import { pool } from '../config/db.js'
import type { AuthScope } from '../types/security.js'
import type {
  Complaint,
  ComplaintStats,
  CreateComplaintInput,
  TicketKind,
  UpdateComplaintInput,
} from '../types/complaints.js'
import type { TicketPriority } from '../types/maintenance.js'
import {
  addTicketAttachment,
  addTicketComment,
  deleteTicketAttachment,
  getTicket,
  listTicketAttachments,
  listTicketEvents,
  toMaintenanceScope,
} from './maintenanceService.js'

// Re-export computeSlaTimestamps - it's not exported, need to duplicate or export

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}`
}

async function generateReferenceCode(buildingId: string): Promise<string> {
  const { rows } = await pool.query<{ n: string }>(
    `SELECT COUNT(*)::text AS n FROM maintenance_tickets
     WHERE building_id = $1 AND ticket_kind != 'maintenance'
       AND created_at::date = CURRENT_DATE`,
    [buildingId]
  )
  const seq = String(Number(rows[0]?.n ?? 0) + 1).padStart(3, '0')
  const d = new Date()
  const yy = String(d.getFullYear()).slice(-2)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `RC-${yy}${mm}${dd}-${seq}`
}

const complaintSelect = `
  SELECT t.id, COALESCE(t.reference_code, '') AS "referenceCode",
         t.ticket_kind::text AS "ticketKind", t.title,
         COALESCE(t.description, '') AS description,
         t.complaint_category::text AS "complaintCategory",
         t.priority::text AS priority, t.status::text AS status,
         t.area_type::text AS "areaType",
         COALESCE(t.location_detail, '') AS "locationDetail",
         un.number AS "unitNumber", ru.name AS "reporterName",
         COALESCE(t.admin_response, '') AS "adminResponse",
         t.due_at::text AS "dueAt",
         (t.status IN ('open', 'in_progress', 'waiting_vendor')
          AND t.due_at IS NOT NULL AND NOW() > t.due_at) AS "slaBreached",
         (t.status IN ('open', 'in_progress', 'waiting_vendor')
          AND t.sla_warning_at IS NOT NULL AND NOW() > t.sla_warning_at
          AND (t.due_at IS NULL OR NOW() <= t.due_at)) AS "slaWarning",
         CASE WHEN t.due_at IS NOT NULL AND t.due_at > t.created_at THEN
           LEAST(100, GREATEST(0,
             EXTRACT(EPOCH FROM (NOW() - t.created_at))
             / NULLIF(EXTRACT(EPOCH FROM (t.due_at - t.created_at)), 0) * 100))
         ELSE 0 END AS "slaPercentElapsed",
         (SELECT COUNT(*)::int FROM maintenance_ticket_attachments a
          WHERE a.ticket_id = t.id) AS "attachmentCount",
         t.resolved_at::text AS "resolvedAt",
         t.created_at::text AS "createdAt", t.updated_at::text AS "updatedAt"
  FROM maintenance_tickets t
  LEFT JOIN users ru ON ru.id = t.reporter_id
  LEFT JOIN units un ON un.id = t.unit_id
`

async function notifyReporter(
  buildingId: string,
  residentId: string,
  title: string,
  message: string,
  refId: string
): Promise<void> {
  await pool.query(
    `INSERT INTO resident_notifications (id, building_id, resident_id, kind, title, message, ref_id)
     VALUES ($1, $2, $3, 'complaint', $4, $5, $6)`,
    [nextId('ntf'), buildingId, residentId, title, message, refId]
  )
}

function defaultPriority(kind: TicketKind): TicketPriority {
  if (kind === 'suggestion' || kind === 'praise') return 'low'
  return 'medium'
}

export async function getComplaintStats(scope: AuthScope): Promise<ComplaintStats> {
  const residentFilter = scope.role === 'resident' ? ' AND reporter_id = $2' : ''
  const params: unknown[] = [scope.buildingId]
  if (scope.role === 'resident') params.push(scope.userId)

  const { rows } = await pool.query<{
    total: string
    open: string
    in_progress: string
    resolved: string
    suggestions: string
  }>(
    `SELECT
       (SELECT COUNT(*)::text FROM maintenance_tickets
        WHERE building_id = $1 AND ticket_kind IN ('complaint', 'suggestion', 'praise')${residentFilter}) AS total,
       (SELECT COUNT(*)::text FROM maintenance_tickets
        WHERE building_id = $1 AND ticket_kind IN ('complaint', 'suggestion', 'praise')
          AND status = 'open'${residentFilter}) AS open,
       (SELECT COUNT(*)::text FROM maintenance_tickets
        WHERE building_id = $1 AND ticket_kind IN ('complaint', 'suggestion', 'praise')
          AND status IN ('in_progress', 'waiting_vendor')${residentFilter}) AS in_progress,
       (SELECT COUNT(*)::text FROM maintenance_tickets
        WHERE building_id = $1 AND ticket_kind IN ('complaint', 'suggestion', 'praise')
          AND status IN ('resolved', 'closed')${residentFilter}) AS resolved,
       (SELECT COUNT(*)::text FROM maintenance_tickets
        WHERE building_id = $1 AND ticket_kind = 'suggestion'${residentFilter}) AS suggestions`,
    params
  )
  const r = rows[0]
  return {
    total: Number(r?.total ?? 0),
    open: Number(r?.open ?? 0),
    inProgress: Number(r?.in_progress ?? 0),
    resolved: Number(r?.resolved ?? 0),
    suggestions: Number(r?.suggestions ?? 0),
  }
}

export async function listComplaints(
  scope: AuthScope,
  opts?: { status?: string; kind?: string }
): Promise<Complaint[]> {
  let query = `${complaintSelect} WHERE t.building_id = $1
    AND t.ticket_kind IN ('complaint', 'suggestion', 'praise')`
  const params: unknown[] = [scope.buildingId]

  if (scope.role === 'resident') {
    params.push(scope.userId)
    query += ` AND t.reporter_id = $${params.length}`
  }
  if (opts?.kind && opts.kind !== 'all') {
    params.push(opts.kind)
    query += ` AND t.ticket_kind = $${params.length}::ticket_kind`
  }
  if (opts?.status) {
    params.push(opts.status)
    query += ` AND t.status = $${params.length}::ticket_status`
  }
  query += ` ORDER BY t.created_at DESC`

  const { rows } = await pool.query(query, params)
  return rows
}

export async function getComplaint(scope: AuthScope, id: string): Promise<Complaint | null> {
  let query = `${complaintSelect} WHERE t.id = $1 AND t.building_id = $2
    AND t.ticket_kind IN ('complaint', 'suggestion', 'praise')`
  const params: unknown[] = [id, scope.buildingId]

  if (scope.role === 'resident') {
    params.push(scope.userId)
    query += ` AND t.reporter_id = $${params.length}`
  }

  const { rows } = await pool.query(query, params)
  return rows[0] ?? null
}

export async function createComplaint(
  scope: AuthScope,
  input: CreateComplaintInput
): Promise<Complaint> {
  if (!input.title?.trim()) throw new Error('Título requerido')
  if (!input.complaintCategory) throw new Error('Categoría requerida')

  const ticketKind: TicketKind = input.ticketKind ?? 'complaint'
  const priority = input.priority ?? defaultPriority(ticketKind)
  const unitId = scope.role === 'resident' ? scope.unitId : input.areaType === 'unit' ? scope.unitId : null
  const areaType = input.areaType ?? (unitId ? 'unit' : 'common')

  const id = nextId('tkt')
  const referenceCode = await generateReferenceCode(scope.buildingId)

  const hoursMap: Record<TicketPriority, number> = {
    urgent: 24,
    high: 48,
    medium: 120,
    low: 336,
  }
  const hours = hoursMap[priority]
  const fromDate = new Date()
  const dueAt = new Date(fromDate.getTime() + hours * 60 * 60 * 1000)
  const slaWarningAt = new Date(fromDate.getTime() + hours * 60 * 60 * 1000 * 0.8)

  await pool.query(
    `INSERT INTO maintenance_tickets (
       id, building_id, reporter_id, unit_id, title, description, category,
       priority, ticket_kind, complaint_category, reference_code,
       area_type, location_detail, status, due_at, sla_warning_at
     ) VALUES ($1, $2, $3, $4, $5, $6, 'other'::vendor_category, $7::ticket_priority,
               $8::ticket_kind, $9::complaint_category, $10, $11::ticket_area, $12, 'open', $13, $14)`,
    [
      id,
      scope.buildingId,
      scope.userId,
      areaType === 'unit' ? unitId : null,
      input.title.trim(),
      input.description ?? '',
      priority,
      ticketKind,
      input.complaintCategory,
      referenceCode,
      areaType,
      input.locationDetail ?? '',
      dueAt,
      slaWarningAt,
    ]
  )

  await pool.query(
    `INSERT INTO maintenance_ticket_events (id, ticket_id, event_type, message, actor_user_id, actor_name)
     VALUES ($1, $2, 'created', $3, $4, $5)`,
    [
      nextId('tev'),
      id,
      `${ticketKind === 'suggestion' ? 'Sugerencia' : ticketKind === 'praise' ? 'Felicitación' : 'Reclamo'} registrado (${referenceCode})`,
      scope.userId,
      scope.name,
    ]
  )

  await pool.query(
    `INSERT INTO security_logs (id, building_id, event_type, message, actor_user_id, actor_name)
     VALUES ($1, $2, 'incident', $3, $4, $5)`,
    [
      nextId('log'),
      scope.buildingId,
      `Nuevo reclamo ${referenceCode}: ${input.title}`,
      scope.userId,
      scope.name,
    ]
  )

  return (await getComplaint(scope, id))!
}

export async function updateComplaint(
  scope: AuthScope,
  id: string,
  input: UpdateComplaintInput
): Promise<Complaint | null> {
  const existing = await pool.query<{
    reporter_id: string
    title: string
    reference_code: string
  }>(
    `SELECT reporter_id::text, title, reference_code
     FROM maintenance_tickets WHERE id = $1 AND building_id = $2
       AND ticket_kind IN ('complaint', 'suggestion', 'praise')`,
    [id, scope.buildingId]
  )
  if (!existing.rowCount) return null

  if (scope.role === 'resident') {
    if (existing.rows[0].reporter_id !== scope.userId) return null
    if (input.status && input.status !== 'cancelled') {
      throw new Error('Solo administración puede actualizar el estado')
    }
  }

  const fields: string[] = ['updated_at = NOW()']
  const params: unknown[] = [id, scope.buildingId]

  if (input.status) {
    params.push(input.status)
    fields.push(`status = $${params.length}::ticket_status`)
    if (input.status === 'resolved' || input.status === 'closed') {
      fields.push(`resolved_at = COALESCE(resolved_at, NOW())`)
    }
    if (input.status === 'closed') fields.push(`closed_at = NOW()`)
  }
  if (input.adminResponse !== undefined && scope.role !== 'resident') {
    params.push(input.adminResponse)
    fields.push(`admin_response = $${params.length}`)
  }

  if (fields.length === 1) return getComplaint(scope, id)

  await pool.query(
    `UPDATE maintenance_tickets SET ${fields.join(', ')} WHERE id = $1 AND building_id = $2`,
    params
  )

  if (input.status) {
    await pool.query(
      `INSERT INTO maintenance_ticket_events (id, ticket_id, event_type, message, actor_user_id, actor_name)
       VALUES ($1, $2, 'status', $3, $4, $5)`,
      [
        nextId('tev'),
        id,
        `Estado actualizado → ${input.status}`,
        scope.userId,
        scope.name,
      ]
    )

    const reporterId = existing.rows[0].reporter_id
    if (reporterId && scope.role !== 'resident') {
      await notifyReporter(
        scope.buildingId,
        reporterId,
        `Actualización ${existing.rows[0].reference_code}`,
        `Su reclamo "${existing.rows[0].title}" cambió a: ${input.status}`,
        id
      )
    }
  }

  if (input.adminResponse && scope.role !== 'resident') {
    const reporterId = existing.rows[0].reporter_id
    if (reporterId) {
      await notifyReporter(
        scope.buildingId,
        reporterId,
        `Respuesta a ${existing.rows[0].reference_code}`,
        input.adminResponse.slice(0, 200),
        id
      )
    }
  }

  return getComplaint(scope, id)
}

export {
  listTicketAttachments,
  addTicketAttachment,
  deleteTicketAttachment,
  listTicketEvents,
  addTicketComment,
  getTicket,
  toMaintenanceScope,
}
