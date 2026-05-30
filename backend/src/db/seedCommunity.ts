import type { Pool } from 'pg'

export async function seedCommunity(pool: Pool): Promise<void> {
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM community_announcements WHERE building_id = 'bld-001'`
  )
  if (Number(rows[0]?.count) > 0) return

  console.log('[db] Seed comunidad (bld-001)...')

  await pool.query(
    `INSERT INTO community_announcements (id, building_id, author_id, title, body, priority, pinned)
     SELECT 'ann-mant', 'bld-001', u.id, 'Mantención ascensores Torre A',
            'El sábado 24 de 08:00 a 14:00 se realizará mantención preventiva. Usar escaleras si es posible.',
            'urgent', TRUE
     FROM users u WHERE u.email = 'admin@edificio.cl'`
  )

  await pool.query(
    `INSERT INTO community_announcements (id, building_id, author_id, title, body, priority)
     SELECT 'ann-quincho', 'bld-001', u.id, 'Reglamento quincho actualizado',
            'Recuerden reservar con 48h de anticipación y dejar el espacio limpio.',
            'info'
     FROM users u WHERE u.email = 'admin@edificio.cl'`
  )

  const pollOptions = JSON.stringify([
    { id: 'opt-a', text: 'Sí, me interesa', votes: 2 },
    { id: 'opt-b', text: 'No por ahora', votes: 1 },
    { id: 'opt-c', text: 'Prefiero otra fecha', votes: 0 },
  ])

  const endsAt = new Date()
  endsAt.setDate(endsAt.getDate() + 14)

  await pool.query(
    `INSERT INTO community_polls (id, building_id, author_id, question, options, ends_at)
     SELECT 'poll-yoga', 'bld-001', u.id, '¿Les interesa una clase de yoga los domingos en la sala multiuso?',
            $1::jsonb, $2
     FROM users u WHERE u.email = 'admin@edificio.cl'`,
    [pollOptions, endsAt]
  )

  await pool.query(
    `INSERT INTO community_poll_votes (poll_id, user_id, option_id)
     SELECT 'poll-yoga', u.id, 'opt-a' FROM users u WHERE u.email IN ('residente@domo.cl', 'vecino1@domo.cl')`
  )

  await pool.query(
    `INSERT INTO community_poll_votes (poll_id, user_id, option_id)
     SELECT 'poll-yoga', u.id, 'opt-b' FROM users u WHERE u.email = 'vecino2@domo.cl'`
  )

  await pool.query(
    `INSERT INTO community_messages (id, building_id, author_id, message, channel) VALUES
     ('msg-1', 'bld-001', (SELECT id FROM users WHERE email = 'residente@domo.cl'),
      '¿Alguien vende bicicleta infantil?', 'general'),
     ('msg-2', 'bld-001', (SELECT id FROM users WHERE email = 'vecino1@domo.cl'),
      'Yo tengo una, te escribo por interno 👋', 'general'),
     ('msg-3', 'bld-001', (SELECT id FROM users WHERE email = 'admin@edificio.cl'),
      'Recordatorio: reunión de copropiedad el viernes 19:00 en sala multiuso.', 'general')`
  )

  console.log('[db] Seed comunidad listo')
}
