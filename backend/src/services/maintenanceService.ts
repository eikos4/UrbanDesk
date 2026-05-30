import { pool } from '../config/db.js'
import {
  DEFAULT_SLA_HOURS,
  DEFAULT_SLA_WARNING_PERCENT,
  MAX_ATTACHMENT_BYTES,
  MAX_ATTACHMENTS_PER_TICKET,
} from '../config/maintenanceSla.js'
import type { AuthScope } from '../types/security.js'
import type {
  AddTicketCommentInput,
  CreateAttachmentInput,
  CreateTicketInput,
  MaintenanceStats,
  MaintenanceTicket,
  SlaAlertTicket,
  SlaConfig,
  TicketAttachment,
  TicketEvent,
  TicketPriority,
  TicketStatus,
  UpdateSlaConfigInput,
  UpdateTicketInput,
  VendorCategory,
} from '../types/maintenance.js'
import { isBuildingStaff } from '../utils/roles.js'

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}`
}

const ticketSelect = `
  SELECT t.id, t.title, COALESCE(t.description, '') AS description,
         t.category::text AS category, t.priority::text AS priority, t.status::text AS status,
         t.area_type::text AS "areaType", COALESCE(t.location_detail, '') AS "locationDetail",
         COALESCE(t.internal_notes, '') AS "internalNotes",
         t.reporter_id::text AS "reporterId", ru.name AS "reporterName",
         t.unit_id AS "unitId", un.number AS "unitNumber",
         t.vendor_id AS "vendorId", v.name AS "vendorName",
         t.assigned_to::text AS "assignedTo", au.name AS "assignedToName",
         t.resolved_at::text AS "resolvedAt", t.closed_at::text AS "closedAt",
         t.due_at::text AS "dueAt", t.sla_warning_at::text AS "slaWarningAt",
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
         t.ticket_kind::text AS "ticketKind",
         t.complaint_category::text AS "complaintCategory",
         COALESCE(t.reference_code, '') AS "referenceCode",
         COALESCE(t.admin_response, '') AS "adminResponse",
         t.created_at::text AS "createdAt", t.updated_at::text AS "updatedAt"
  FROM maintenance_tickets t
  LEFT JOIN users ru ON ru.id = t.reporter_id
  LEFT JOIN units un ON un.id = t.unit_id
  LEFT JOIN vendors v ON v.id = t.vendor_id
  LEFT JOIN users au ON au.id = t.assigned_to
`

async function appendTicketEvent(
  ticketId: string,
  eventType: string,
  message: string,
  actorUserId: string | null,
  actorName: string
): Promise<void> {
  await pool.query(
    `INSERT INTO maintenance_ticket_events (id, ticket_id, event_type, message, actor_user_id, actor_name)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [nextId('tev'), ticketId, eventType, message, actorUserId, actorName]
  )
}

async function notifyReporter(
  buildingId: string,
  residentId: string,
  title: string,
  message: string,
  refId: string
): Promise<void> {
  await pool.query(
    `INSERT INTO resident_notifications (id, building_id, resident_id, kind, title, message, ref_id)
     VALUES ($1, $2, $3, 'maintenance', $4, $5, $6)`,
    [nextId('ntf'), buildingId, residentId, title, message, refId]
  )
}

async function getSlaHours(buildingId: string, priority: TicketPriority): Promise<number> {
  const { rows } = await pool.query<{
    hours_low: number
    hours_medium: number
    hours_high: number
    hours_urgent: number
  }>(
    `SELECT hours_low, hours_medium, hours_high, hours_urgent
     FROM maintenance_sla_config WHERE building_id = $1`,
    [buildingId]
  )
  const cfg = rows[0]
  if (!cfg) return DEFAULT_SLA_HOURS[priority]
  const map: Record<TicketPriority, number> = {
    low: cfg.hours_low,
    medium: cfg.hours_medium,
    high: cfg.hours_high,
    urgent: cfg.hours_urgent,
  }
  return map[priority]
}

async function getWarningPercent(buildingId: string): Promise<number> {
  const { rows } = await pool.query<{ warning_percent: number }>(
    `SELECT warning_percent FROM maintenance_sla_config WHERE building_id = $1`,
    [buildingId]
  )
  return rows[0]?.warning_percent ?? DEFAULT_SLA_WARNING_PERCENT
}

async function computeSlaTimestamps(
  buildingId: string,
  priority: TicketPriority,
  fromDate: Date = new Date()
): Promise<{ dueAt: Date; slaWarningAt: Date }> {
  const hours = await getSlaHours(buildingId, priority)
  const warningPct = await getWarningPercent(buildingId)
  const dueAt = new Date(fromDate.getTime() + hours * 60 * 60 * 1000)
  const slaWarningAt = new Date(
    fromDate.getTime() + hours * 60 * 60 * 1000 * (warningPct / 100)
  )
  return { dueAt, slaWarningAt }
}

async function processSlaAlerts(buildingId: string): Promise<void> {
  const { rows: warningTickets } = await pool.query<{
    id: string
    title: string
    reporter_id: string | null
  }>(
    `SELECT id, title, reporter_id::text
     FROM maintenance_tickets
     WHERE building_id = $1
       AND status IN ('open', 'in_progress', 'waiting_vendor')
       AND sla_warning_at IS NOT NULL AND NOW() > sla_warning_at
       AND (due_at IS NULL OR NOW() <= due_at)
       AND sla_warning_sent = FALSE`,
    [buildingId]
  )

  for (const t of warningTickets) {
    await pool.query(
      `UPDATE maintenance_tickets SET sla_warning_sent = TRUE WHERE id = $1`,
      [t.id]
    )
    await appendTicketEvent(
      t.id,
      'sla_warning',
      'SLA: se acerca el plazo de resolución',
      null,
      'Sistema'
    )
    await pool.query(
      `INSERT INTO security_logs (id, building_id, event_type, message, actor_user_id, actor_name)
       VALUES ($1, $2, 'incident', $3, NULL, 'SLA Mantenimiento')`,
      [nextId('log'), buildingId, `Alerta SLA (próximo vencimiento): ${t.title}`]
    )
    if (t.reporter_id) {
      await notifyReporter(
        buildingId,
        t.reporter_id,
        'Ticket próximo a vencer',
        `Su reporte "${t.title}" está cerca del plazo de atención`,
        t.id
      )
    }
  }

  const { rows: breachTickets } = await pool.query<{
    id: string
    title: string
    reporter_id: string | null
  }>(
    `SELECT id, title, reporter_id::text
     FROM maintenance_tickets
     WHERE building_id = $1
       AND status IN ('open', 'in_progress', 'waiting_vendor')
       AND due_at IS NOT NULL AND NOW() > due_at
       AND sla_breach_sent = FALSE`,
    [buildingId]
  )

  for (const t of breachTickets) {
    await pool.query(`UPDATE maintenance_tickets SET sla_breach_sent = TRUE WHERE id = $1`, [t.id])
    await appendTicketEvent(
      t.id,
      'sla_breach',
      'SLA incumplido: plazo de resolución superado',
      null,
      'Sistema'
    )
    await pool.query(
      `INSERT INTO security_logs (id, building_id, event_type, message, actor_user_id, actor_name)
       VALUES ($1, $2, 'incident', $3, NULL, 'SLA Mantenimiento')`,
      [nextId('log'), buildingId, `SLA vencido: ${t.title}`]
    )
    if (t.reporter_id) {
      await notifyReporter(
        buildingId,
        t.reporter_id,
        'Ticket con plazo vencido',
        `Su reporte "${t.title}" superó el tiempo de atención comprometido`,
        t.id
      )
    }
  }
}

export async function getMaintenanceStats(scope: AuthScope): Promise<MaintenanceStats> {
  if (isBuildingStaff(scope.role)) {
    await processSlaAlerts(scope.buildingId)
  }
  const residentFilter = scope.role === 'resident' ? ' AND reporter_id = $2' : ''
  const kindFilter = ` AND ticket_kind = 'maintenance'`
  const params: unknown[] = [scope.buildingId]
  if (scope.role === 'resident') params.push(scope.userId)

  const { rows } = await pool.query<{
    open: string
    in_progress: string
    waiting_vendor: string
    resolved_month: string
    urgent: string
  }>(
    `SELECT
       (SELECT COUNT(*)::text FROM maintenance_tickets
        WHERE building_id = $1 AND status = 'open'${kindFilter}${residentFilter}) AS open,
       (SELECT COUNT(*)::text FROM maintenance_tickets
        WHERE building_id = $1 AND status = 'in_progress'${kindFilter}${residentFilter}) AS in_progress,
       (SELECT COUNT(*)::text FROM maintenance_tickets
        WHERE building_id = $1 AND status = 'waiting_vendor'${kindFilter}${residentFilter}) AS waiting_vendor,
       (SELECT COUNT(*)::text FROM maintenance_tickets
        WHERE building_id = $1 AND status IN ('resolved', 'closed')
          AND resolved_at >= date_trunc('month', CURRENT_DATE)${kindFilter}${residentFilter}) AS resolved_month,
       (SELECT COUNT(*)::text FROM maintenance_tickets
        WHERE building_id = $1 AND status IN ('open', 'in_progress', 'waiting_vendor')
          AND priority = 'urgent'${kindFilter}${residentFilter}) AS urgent`,
    params
  )

  const { rows: byCat } = await pool.query<{ category: VendorCategory; count: string }>(
    `SELECT category::text AS category, COUNT(*)::text AS count
     FROM maintenance_tickets
     WHERE building_id = $1 AND status NOT IN ('closed', 'cancelled')${kindFilter}${residentFilter}
     GROUP BY category`,
    params
  )

  const slaParams: unknown[] = [scope.buildingId]
  let slaFilter = kindFilter
  if (scope.role === 'resident') {
    slaParams.push(scope.userId)
    slaFilter += ' AND reporter_id = $2'
  }

  const { rows: slaRows } = await pool.query<{ overdue: string; warning: string }>(
    `SELECT
       (SELECT COUNT(*)::text FROM maintenance_tickets
        WHERE building_id = $1 AND status IN ('open', 'in_progress', 'waiting_vendor')
          AND due_at IS NOT NULL AND NOW() > due_at${slaFilter}) AS overdue,
       (SELECT COUNT(*)::text FROM maintenance_tickets
        WHERE building_id = $1 AND status IN ('open', 'in_progress', 'waiting_vendor')
          AND sla_warning_at IS NOT NULL AND NOW() > sla_warning_at
          AND (due_at IS NULL OR NOW() <= due_at)${slaFilter}) AS warning`,
    slaParams
  )

  let slaAlerts: SlaAlertTicket[] = []
  if (isBuildingStaff(scope.role)) {
    const { rows: alertRows } = await pool.query<SlaAlertTicket>(
      `SELECT t.id, t.title, t.priority::text AS priority, t.status::text AS status,
              t.due_at::text AS "dueAt",
              (NOW() > t.due_at) AS "slaBreached",
              (NOW() > t.sla_warning_at AND NOW() <= t.due_at) AS "slaWarning",
              un.number AS "unitNumber"
       FROM maintenance_tickets t
       LEFT JOIN units un ON un.id = t.unit_id
       WHERE t.building_id = $1
         AND t.ticket_kind = 'maintenance'
         AND t.status IN ('open', 'in_progress', 'waiting_vendor')
         AND t.due_at IS NOT NULL
         AND (NOW() > t.sla_warning_at OR NOW() > t.due_at)
       ORDER BY t.due_at ASC
       LIMIT 10`,
      [scope.buildingId]
    )
    slaAlerts = alertRows
  }

  const r = rows[0]
  const sr = slaRows[0]
  return {
    open: Number(r?.open ?? 0),
    inProgress: Number(r?.in_progress ?? 0),
    waitingVendor: Number(r?.waiting_vendor ?? 0),
    resolvedThisMonth: Number(r?.resolved_month ?? 0),
    urgentOpen: Number(r?.urgent ?? 0),
    slaOverdue: Number(sr?.overdue ?? 0),
    slaWarning: Number(sr?.warning ?? 0),
    byCategory: byCat.map((c) => ({ category: c.category, count: Number(c.count) })),
    slaAlerts,
  }
}

export async function countOpenTickets(buildingId: string): Promise<number> {
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM maintenance_tickets
     WHERE building_id = $1 AND ticket_kind = 'maintenance'
       AND status IN ('open', 'in_progress', 'waiting_vendor')`,
    [buildingId]
  )
  return Number(rows[0]?.count ?? 0)
}

export async function listTickets(
  scope: AuthScope,
  opts?: { status?: string; category?: string; vendorId?: string; ticketKind?: string }
): Promise<MaintenanceTicket[]> {
  let query = `${ticketSelect} WHERE t.building_id = $1`
  const params: unknown[] = [scope.buildingId]

  const kindFilter = opts?.ticketKind ?? 'maintenance'
  if (kindFilter !== 'all') {
    params.push(kindFilter)
    query += ` AND t.ticket_kind = $${params.length}::ticket_kind`
  }

  if (scope.role === 'resident' && kindFilter === 'maintenance') {
    params.push(scope.userId)
    query += ` AND t.reporter_id = $${params.length}`
  }
  if (opts?.status) {
    params.push(opts.status)
    query += ` AND t.status = $${params.length}::ticket_status`
  }
  if (opts?.category) {
    params.push(opts.category)
    query += ` AND t.category = $${params.length}::vendor_category`
  }
  if (opts?.vendorId) {
    params.push(opts.vendorId)
    query += ` AND t.vendor_id = $${params.length}`
  }
  query += ` ORDER BY
    CASE t.priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END,
    t.created_at DESC`

  const { rows } = await pool.query(query, params)
  return rows
}

export async function getTicket(scope: AuthScope, id: string): Promise<MaintenanceTicket | null> {
  let query = `${ticketSelect} WHERE t.id = $1 AND t.building_id = $2`
  const params: unknown[] = [id, scope.buildingId]

  if (scope.role === 'resident') {
    params.push(scope.userId)
    query += ` AND t.reporter_id = $${params.length}`
  }

  const { rows } = await pool.query(query, params)
  return rows[0] ?? null
}

export async function listTicketEvents(scope: AuthScope, ticketId: string): Promise<TicketEvent[]> {
  const ticket = await getTicket(scope, ticketId)
  if (!ticket) return []

  const { rows } = await pool.query<TicketEvent>(
    `SELECT id, ticket_id AS "ticketId", event_type AS "eventType", message,
            COALESCE(actor_name, '') AS "actorName", created_at::text AS "createdAt"
     FROM maintenance_ticket_events
     WHERE ticket_id = $1
     ORDER BY created_at ASC`,
    [ticketId]
  )
  return rows
}

export async function createTicket(
  scope: AuthScope,
  input: CreateTicketInput
): Promise<MaintenanceTicket> {
  if (!input.title?.trim()) throw new Error('Título requerido')

  let unitId: string | null = input.unitId ?? null
  let reporterId: string | null = scope.userId

  if (scope.role === 'resident') {
    unitId = scope.unitId
    if (!unitId && input.areaType !== 'common') {
      throw new Error('Unidad no asignada — contacte administración')
    }
  } else if (input.unitId) {
    const u = await pool.query(
      `SELECT id FROM units WHERE id = $1 AND building_id = $2`,
      [input.unitId, scope.buildingId]
    )
    if (!u.rowCount) throw new Error('Unidad no válida')
  }

  const id = nextId('tkt')
  const areaType = input.areaType ?? (unitId ? 'unit' : 'common')
  const priority = input.priority ?? 'medium'
  const { dueAt, slaWarningAt } = await computeSlaTimestamps(scope.buildingId, priority)

  await pool.query(
    `INSERT INTO maintenance_tickets (
       id, building_id, reporter_id, unit_id, vendor_id, title, description,
       category, priority, area_type, location_detail, status, due_at, sla_warning_at
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::vendor_category, $9::ticket_priority,
               $10::ticket_area, $11, 'open', $12, $13)`,
    [
      id,
      scope.buildingId,
      reporterId,
      areaType === 'unit' ? unitId : null,
      input.vendorId ?? null,
      input.title.trim(),
      input.description ?? '',
      input.category ?? 'other',
      priority,
      areaType,
      input.locationDetail ?? '',
      dueAt,
      slaWarningAt,
    ]
  )

  await appendTicketEvent(
    id,
    'created',
    `Ticket creado: ${input.title}`,
    scope.userId,
    scope.name
  )

  if (scope.role === 'resident') {
    await pool.query(
      `INSERT INTO security_logs (id, building_id, event_type, message, actor_user_id, actor_name)
       VALUES ($1, $2, 'incident', $3, $4, $5)`,
      [
        nextId('log'),
        scope.buildingId,
        `Reporte mantenimiento: ${input.title}`,
        scope.userId,
        scope.name,
      ]
    )
  }

  return (await getTicket(scope, id))!
}

export async function updateTicket(
  scope: AuthScope,
  id: string,
  input: UpdateTicketInput
): Promise<MaintenanceTicket | null> {
  const existing = await pool.query<{
    reporter_id: string
    status: string
    title: string
  }>(`SELECT reporter_id::text, status::text, title FROM maintenance_tickets WHERE id = $1 AND building_id = $2`, [
    id,
    scope.buildingId,
  ])
  if (!existing.rowCount) return null

  if (scope.role === 'resident') {
    if (existing.rows[0].reporter_id !== scope.userId) return null
    if (input.status && input.status !== 'cancelled') {
      throw new Error('Solo administración puede cambiar el estado del ticket')
    }
    const allowed: (keyof UpdateTicketInput)[] = ['title', 'description']
    const keys = Object.keys(input) as (keyof UpdateTicketInput)[]
    if (keys.some((k) => !allowed.includes(k))) {
      throw new Error('Solo puede editar título y descripción')
    }
    if (existing.rows[0].status !== 'open') {
      throw new Error('No puede editar un ticket ya en gestión')
    }
  }

  const fields: string[] = ['updated_at = NOW()']
  const params: unknown[] = [id, scope.buildingId]
  const statusChange = input.status && input.status !== existing.rows[0].status

  if (input.title) {
    params.push(input.title)
    fields.push(`title = $${params.length}`)
  }
  if (input.description !== undefined) {
    params.push(input.description)
    fields.push(`description = $${params.length}`)
  }
  if (input.category) {
    params.push(input.category)
    fields.push(`category = $${params.length}::vendor_category`)
  }
  if (input.priority) {
    params.push(input.priority)
    fields.push(`priority = $${params.length}::ticket_priority`)
    const { dueAt, slaWarningAt } = await computeSlaTimestamps(
      scope.buildingId,
      input.priority
    )
    params.push(dueAt)
    fields.push(`due_at = $${params.length}`)
    params.push(slaWarningAt)
    fields.push(`sla_warning_at = $${params.length}`)
    fields.push(`sla_warning_sent = FALSE`)
    fields.push(`sla_breach_sent = FALSE`)
  }
  if (input.status) {
    params.push(input.status)
    fields.push(`status = $${params.length}::ticket_status`)
    if (input.status === 'resolved') fields.push(`resolved_at = NOW()`)
    if (input.status === 'closed') {
      fields.push(`closed_at = NOW()`)
      fields.push(`resolved_at = COALESCE(resolved_at, NOW())`)
    }
  }
  if (input.areaType) {
    params.push(input.areaType)
    fields.push(`area_type = $${params.length}::ticket_area`)
  }
  if (input.locationDetail !== undefined) {
    params.push(input.locationDetail)
    fields.push(`location_detail = $${params.length}`)
  }
  if (input.vendorId !== undefined) {
    params.push(input.vendorId)
    fields.push(`vendor_id = $${params.length}`)
  }
  if (input.assignedTo !== undefined) {
    params.push(input.assignedTo)
    fields.push(`assigned_to = $${params.length}`)
  }
  if (input.internalNotes !== undefined && isBuildingStaff(scope.role)) {
    params.push(input.internalNotes)
    fields.push(`internal_notes = $${params.length}`)
  }

  if (fields.length === 1) return getTicket(scope, id)

  await pool.query(
    `UPDATE maintenance_tickets SET ${fields.join(', ')} WHERE id = $1 AND building_id = $2`,
    params
  )

  if (statusChange && input.status) {
    await appendTicketEvent(
      id,
      'status',
      `Estado → ${input.status}`,
      scope.userId,
      scope.name
    )

    const reporterId = existing.rows[0].reporter_id
    if (reporterId && isBuildingStaff(scope.role)) {
      const labels: Record<TicketStatus, string> = {
        open: 'abierto',
        in_progress: 'en curso',
        waiting_vendor: 'esperando proveedor',
        resolved: 'resuelto',
        closed: 'cerrado',
        cancelled: 'cancelado',
      }
      await notifyReporter(
        scope.buildingId,
        reporterId,
        'Actualización de ticket',
        `Su reporte "${existing.rows[0].title}" está ${labels[input.status]}`,
        id
      )
    }
  }

  if (input.vendorId && isBuildingStaff(scope.role)) {
    const v = await pool.query<{ name: string }>(`SELECT name FROM vendors WHERE id = $1`, [
      input.vendorId,
    ])
    if (v.rows[0]) {
      await appendTicketEvent(
        id,
        'vendor',
        `Proveedor asignado: ${v.rows[0].name}`,
        scope.userId,
        scope.name
      )
    }
  }

  return getTicket(scope, id)
}

export async function addTicketComment(
  scope: AuthScope,
  ticketId: string,
  input: AddTicketCommentInput
): Promise<TicketEvent | null> {
  const ticket = await getTicket(scope, ticketId)
  if (!ticket) return null
  if (!input.message?.trim()) throw new Error('Mensaje requerido')

  await appendTicketEvent(ticketId, 'comment', input.message.trim(), scope.userId, scope.name)

  const events = await listTicketEvents(scope, ticketId)
  return events[events.length - 1] ?? null
}

export async function listTicketAttachments(
  scope: AuthScope,
  ticketId: string,
  includeContent = false
): Promise<TicketAttachment[]> {
  const ticket = await getTicket(scope, ticketId)
  if (!ticket) return []

  const { rows } = await pool.query<TicketAttachment>(
    `SELECT id, ticket_id AS "ticketId", file_name AS "fileName", mime_type AS "mimeType",
            size_bytes AS "sizeBytes", uploaded_by_name AS "uploadedByName",
            created_at::text AS "createdAt"
            ${includeContent ? ', content_base64 AS "contentBase64"' : ''}
     FROM maintenance_ticket_attachments
     WHERE ticket_id = $1 AND building_id = $2
     ORDER BY created_at ASC`,
    [ticketId, scope.buildingId]
  )
  return rows
}

export async function addTicketAttachment(
  scope: AuthScope,
  ticketId: string,
  input: CreateAttachmentInput
): Promise<TicketAttachment> {
  const ticket = await getTicket(scope, ticketId)
  if (!ticket) throw new Error('Ticket no encontrado')

  const raw = input.contentBase64.replace(/^data:[^;]+;base64,/, '')
  const sizeBytes = Math.ceil((raw.length * 3) / 4)
  if (sizeBytes > MAX_ATTACHMENT_BYTES) {
    throw new Error(`Archivo muy grande (máx. ${MAX_ATTACHMENT_BYTES / 1024 / 1024} MB)`)
  }

  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
  if (!allowed.includes(input.mimeType)) {
    throw new Error('Tipo no permitido. Use JPG, PNG, WEBP, GIF o PDF')
  }

  const { rows: countRows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM maintenance_ticket_attachments WHERE ticket_id = $1`,
    [ticketId]
  )
  if (Number(countRows[0]?.count ?? 0) >= MAX_ATTACHMENTS_PER_TICKET) {
    throw new Error(`Máximo ${MAX_ATTACHMENTS_PER_TICKET} archivos por ticket`)
  }

  const id = nextId('att')
  await pool.query(
    `INSERT INTO maintenance_ticket_attachments (
       id, ticket_id, building_id, file_name, mime_type, size_bytes,
       content_base64, uploaded_by, uploaded_by_name
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      id,
      ticketId,
      scope.buildingId,
      input.fileName.slice(0, 255),
      input.mimeType,
      sizeBytes,
      raw,
      scope.userId,
      scope.name,
    ]
  )

  await appendTicketEvent(
    ticketId,
    'attachment',
    `Adjunto: ${input.fileName}`,
    scope.userId,
    scope.name
  )

  const list = await listTicketAttachments(scope, ticketId, true)
  return list.find((a) => a.id === id)!
}

export async function deleteTicketAttachment(
  scope: AuthScope,
  attachmentId: string
): Promise<boolean> {
  const existing = await pool.query<{ ticket_id: string; reporter_id: string | null }>(
    `SELECT a.ticket_id, t.reporter_id::text
     FROM maintenance_ticket_attachments a
     JOIN maintenance_tickets t ON t.id = a.ticket_id
     WHERE a.id = $1 AND a.building_id = $2`,
    [attachmentId, scope.buildingId]
  )
  if (!existing.rowCount) return false

  if (scope.role === 'resident' && existing.rows[0].reporter_id !== scope.userId) {
    throw new Error('No autorizado')
  }

  const { rowCount } = await pool.query(
    `DELETE FROM maintenance_ticket_attachments WHERE id = $1 AND building_id = $2`,
    [attachmentId, scope.buildingId]
  )
  return (rowCount ?? 0) > 0
}

export async function getSlaConfig(scope: AuthScope): Promise<SlaConfig> {
  const { rows } = await pool.query<SlaConfig>(
    `SELECT building_id AS "buildingId", hours_low AS "hoursLow",
            hours_medium AS "hoursMedium", hours_high AS "hoursHigh",
            hours_urgent AS "hoursUrgent", warning_percent AS "warningPercent"
     FROM maintenance_sla_config WHERE building_id = $1`,
    [scope.buildingId]
  )
  if (rows[0]) return rows[0]

  return {
    buildingId: scope.buildingId,
    hoursLow: DEFAULT_SLA_HOURS.low,
    hoursMedium: DEFAULT_SLA_HOURS.medium,
    hoursHigh: DEFAULT_SLA_HOURS.high,
    hoursUrgent: DEFAULT_SLA_HOURS.urgent,
    warningPercent: DEFAULT_SLA_WARNING_PERCENT,
  }
}

export async function updateSlaConfig(
  scope: AuthScope,
  input: UpdateSlaConfigInput
): Promise<SlaConfig> {
  if (scope.role !== 'building') throw new Error('Solo administración puede configurar SLA')

  const current = await getSlaConfig(scope)
  const next = {
    hoursLow: input.hoursLow ?? current.hoursLow,
    hoursMedium: input.hoursMedium ?? current.hoursMedium,
    hoursHigh: input.hoursHigh ?? current.hoursHigh,
    hoursUrgent: input.hoursUrgent ?? current.hoursUrgent,
    warningPercent: input.warningPercent ?? current.warningPercent,
  }

  await pool.query(
    `INSERT INTO maintenance_sla_config (
       building_id, hours_low, hours_medium, hours_high, hours_urgent, warning_percent, updated_at
     ) VALUES ($1, $2, $3, $4, $5, $6, NOW())
     ON CONFLICT (building_id) DO UPDATE SET
       hours_low = EXCLUDED.hours_low,
       hours_medium = EXCLUDED.hours_medium,
       hours_high = EXCLUDED.hours_high,
       hours_urgent = EXCLUDED.hours_urgent,
       warning_percent = EXCLUDED.warning_percent,
       updated_at = NOW()`,
    [
      scope.buildingId,
      next.hoursLow,
      next.hoursMedium,
      next.hoursHigh,
      next.hoursUrgent,
      next.warningPercent,
    ]
  )

  return getSlaConfig(scope)
}

export function toMaintenanceScope(auth: {
  role: string
  userId: string
  buildingId: string | null
  unitId: string | null
  name: string
}): AuthScope | null {
  if (!auth.buildingId) return null
  if (auth.role !== 'building' && auth.role !== 'resident' && auth.role !== 'reception') {
    return null
  }
  return {
    role: auth.role as AuthScope['role'],
    buildingId: auth.buildingId,
    userId: auth.userId,
    unitId: auth.unitId,
    name: auth.name,
  }
}
