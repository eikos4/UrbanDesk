import { pool } from '../config/db.js'
import type {
  Announcement,
  ChatMessage,
  CommunityScope,
  CommunityStats,
  CreateAnnouncementInput,
  CreateMessageInput,
  CreatePollInput,
  Poll,
  PollOption,
  UpdateAnnouncementInput,
} from '../types/community.js'

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}`
}

export async function getCommunityStats(scope: CommunityScope): Promise<CommunityStats> {
  const { rows } = await pool.query<{
    ann: string
    polls: string
    msgs: string
    pinned: string
  }>(
    `SELECT
       (SELECT COUNT(*)::text FROM community_announcements WHERE building_id = $1) AS ann,
       (SELECT COUNT(*)::text FROM community_polls
        WHERE building_id = $1 AND (ends_at IS NULL OR ends_at > NOW())) AS polls,
       (SELECT COUNT(*)::text FROM community_messages
        WHERE building_id = $1 AND created_at::date = CURRENT_DATE) AS msgs,
       (SELECT COUNT(*)::text FROM community_announcements
        WHERE building_id = $1 AND pinned) AS pinned`,
    [scope.buildingId]
  )
  const r = rows[0]
  return {
    announcements: Number(r?.ann ?? 0),
    activePolls: Number(r?.polls ?? 0),
    messagesToday: Number(r?.msgs ?? 0),
    pinnedCount: Number(r?.pinned ?? 0),
  }
}

export async function listAnnouncements(scope: CommunityScope): Promise<Announcement[]> {
  const { rows } = await pool.query(
    `SELECT a.id, a.title, a.body, a.priority, a.pinned,
            a.author_id::text AS "authorId", u.name AS "authorName",
            a.created_at::text AS "createdAt"
     FROM community_announcements a
     JOIN users u ON u.id = a.author_id
     WHERE a.building_id = $1
     ORDER BY a.pinned DESC, a.created_at DESC`,
    [scope.buildingId]
  )
  return rows
}

export async function createAnnouncement(
  scope: CommunityScope,
  input: CreateAnnouncementInput
): Promise<Announcement> {
  if (scope.role !== 'building') {
    throw new Error('Solo administración puede publicar avisos oficiales')
  }

  const id = nextId('ann')
  await pool.query(
    `INSERT INTO community_announcements (id, building_id, author_id, title, body, priority, pinned)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      id,
      scope.buildingId,
      scope.userId,
      input.title,
      input.body,
      input.priority ?? 'info',
      input.pinned ?? false,
    ]
  )

  const list = await listAnnouncements(scope)
  return list.find((a) => a.id === id)!
}

export async function updateAnnouncement(
  scope: CommunityScope,
  id: string,
  input: UpdateAnnouncementInput
): Promise<Announcement | null> {
  if (scope.role !== 'building') throw new Error('Sin permiso')

  const fields: string[] = []
  const params: unknown[] = [id, scope.buildingId]

  const set = (col: string, val: unknown) => {
    params.push(val)
    fields.push(`${col} = $${params.length}`)
  }

  if (input.title) set('title', input.title)
  if (input.body !== undefined) set('body', input.body)
  if (input.priority) set('priority', input.priority)
  if (input.pinned !== undefined) set('pinned', input.pinned)

  if (fields.length === 0) {
    const list = await listAnnouncements(scope)
    return list.find((a) => a.id === id) ?? null
  }

  await pool.query(
    `UPDATE community_announcements SET ${fields.join(', ')} WHERE id = $1 AND building_id = $2`,
    params
  )

  const list = await listAnnouncements(scope)
  return list.find((a) => a.id === id) ?? null
}

export async function deleteAnnouncement(scope: CommunityScope, id: string): Promise<boolean> {
  if (scope.role !== 'building') return false
  const { rowCount } = await pool.query(
    `DELETE FROM community_announcements WHERE id = $1 AND building_id = $2`,
    [id, scope.buildingId]
  )
  return (rowCount ?? 0) > 0
}

async function hydratePoll(
  row: {
    id: string
    question: string
    options: PollOption[]
    endsAt: string | null
    authorId: string
    authorName: string
    createdAt: string
  },
  userId: string
): Promise<Poll> {
  const vote = await pool.query<{ option_id: string }>(
    `SELECT option_id FROM community_poll_votes WHERE poll_id = $1 AND user_id = $2`,
    [row.id, userId]
  )
  const options = (row.options as PollOption[]) ?? []
  const totalVotes = options.reduce((s, o) => s + (o.votes ?? 0), 0)
  const isOpen = !row.endsAt || new Date(row.endsAt) > new Date()

  return {
    id: row.id,
    question: row.question,
    options,
    endsAt: row.endsAt,
    authorId: row.authorId,
    authorName: row.authorName,
    totalVotes,
    userVotedOptionId: vote.rows[0]?.option_id ?? null,
    isOpen,
    createdAt: row.createdAt,
  }
}

export async function listPolls(scope: CommunityScope): Promise<Poll[]> {
  const { rows } = await pool.query(
    `SELECT p.id, p.question, p.options, p.ends_at::text AS "endsAt",
            p.author_id::text AS "authorId", u.name AS "authorName",
            p.created_at::text AS "createdAt"
     FROM community_polls p
     JOIN users u ON u.id = p.author_id
     WHERE p.building_id = $1
     ORDER BY p.created_at DESC`,
    [scope.buildingId]
  )
  return Promise.all(rows.map((r) => hydratePoll(r, scope.userId)))
}

export async function createPoll(scope: CommunityScope, input: CreatePollInput): Promise<Poll> {
  if (scope.role !== 'building') {
    throw new Error('Solo administración puede crear encuestas')
  }

  if (!input.options?.length || input.options.length < 2) {
    throw new Error('Se requieren al menos 2 opciones')
  }

  const options: PollOption[] = input.options.map((text, i) => ({
    id: `opt-${i}`,
    text,
    votes: 0,
  }))

  const id = nextId('poll')
  await pool.query(
    `INSERT INTO community_polls (id, building_id, author_id, question, options, ends_at)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6::timestamptz)`,
    [
      id,
      scope.buildingId,
      scope.userId,
      input.question,
      JSON.stringify(options),
      input.endsAt ?? null,
    ]
  )

  const list = await listPolls(scope)
  return list.find((p) => p.id === id)!
}

export async function votePoll(
  scope: CommunityScope,
  pollId: string,
  optionId: string
): Promise<Poll | null> {
  const pollRow = await pool.query(
    `SELECT options, ends_at FROM community_polls WHERE id = $1 AND building_id = $2`,
    [pollId, scope.buildingId]
  )
  if (!pollRow.rowCount) return null

  const endsAt = pollRow.rows[0].ends_at as Date | null
  if (endsAt && endsAt < new Date()) {
    throw new Error('La encuesta ya cerró')
  }

  const existing = await pool.query(
    `SELECT option_id FROM community_poll_votes WHERE poll_id = $1 AND user_id = $2`,
    [pollId, scope.userId]
  )
  if (existing.rowCount) {
    throw new Error('Ya votaste en esta encuesta')
  }

  const options = pollRow.rows[0].options as PollOption[]
  const opt = options.find((o) => o.id === optionId)
  if (!opt) throw new Error('Opción no válida')

  opt.votes = (opt.votes ?? 0) + 1

  await pool.query(
    `INSERT INTO community_poll_votes (poll_id, user_id, option_id) VALUES ($1, $2, $3)`,
    [pollId, scope.userId, optionId]
  )

  await pool.query(`UPDATE community_polls SET options = $1::jsonb WHERE id = $2`, [
    JSON.stringify(options),
    pollId,
  ])

  const list = await listPolls(scope)
  return list.find((p) => p.id === pollId) ?? null
}

export async function listMessages(scope: CommunityScope, limit = 80): Promise<ChatMessage[]> {
  const { rows } = await pool.query(
    `SELECT m.id, m.message, m.channel, m.author_id::text AS "authorId",
            u.name AS "authorName", un.number AS "unitNumber",
            m.created_at::text AS "createdAt"
     FROM community_messages m
     JOIN users u ON u.id = m.author_id
     LEFT JOIN units un ON un.id = u.unit_id
     WHERE m.building_id = $1 AND m.channel = 'general'
     ORDER BY m.created_at ASC
     LIMIT $2`,
    [scope.buildingId, limit]
  )
  return rows
}

export async function createMessage(
  scope: CommunityScope,
  input: CreateMessageInput
): Promise<ChatMessage> {
  const id = nextId('msg')
  const channel = input.channel ?? 'general'

  await pool.query(
    `INSERT INTO community_messages (id, building_id, author_id, message, channel)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, scope.buildingId, scope.userId, input.message.trim(), channel]
  )

  const { rows } = await pool.query(
    `SELECT m.id, m.message, m.channel, m.author_id::text AS "authorId",
            u.name AS "authorName", un.number AS "unitNumber",
            m.created_at::text AS "createdAt"
     FROM community_messages m
     JOIN users u ON u.id = m.author_id
     LEFT JOIN units un ON un.id = u.unit_id
     WHERE m.id = $1`,
    [id]
  )
  return rows[0]
}

export function toCommunityScope(auth: {
  role: string
  userId: string
  buildingId: string | null
  name: string
}): CommunityScope | null {
  if (!auth.buildingId) return null
  if (auth.role !== 'building' && auth.role !== 'resident') return null
  return {
    role: auth.role,
    buildingId: auth.buildingId,
    userId: auth.userId,
    name: auth.name,
  }
}
