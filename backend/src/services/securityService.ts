import { pool } from '../config/db.js'
import {
  handleVisitParkingCheckIn,
  handleVisitParkingCheckOut,
} from './parkingService.js'
import type {
  AccessPass,
  AuthScope,
  CreateAccessPassInput,
  CreateLogInput,
  CreateVisitInput,
  SecurityLog,
  SecurityStats,
  UpdateAccessPassInput,
  UpdateVisitInput,
  VisitRequest,
} from '../types/security.js'

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}`
}

async function appendLog(
  buildingId: string,
  eventType: string,
  message: string,
  actorUserId: string | null,
  actorName: string,
  visitId?: string | null
): Promise<void> {
  await pool.query(
    `INSERT INTO security_logs (id, building_id, event_type, message, actor_user_id, actor_name, visit_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [nextId('log'), buildingId, eventType, message, actorUserId, actorName, visitId ?? null]
  )
}

function visitScopeFilter(scope: AuthScope, alias = 'v'): string {
  if (scope.role === 'resident') {
    return ` AND ${alias}.host_resident_id = '${scope.userId}'`
  }
  return ''
}

export async function getSecurityStats(scope: AuthScope): Promise<SecurityStats> {
  const visitFilter = scope.role === 'resident' ? ` AND host_resident_id = $2` : ''
  const params: unknown[] = [scope.buildingId]
  if (scope.role === 'resident') params.push(scope.userId)

  const { rows } = await pool.query<{
    today: string
    expected: string
    checked_in: string
    passes: string
    logs: string
  }>(
    `SELECT
       (SELECT COUNT(*)::text FROM visit_requests
        WHERE building_id = $1 AND expected_at::date = CURRENT_DATE${visitFilter}) AS today,
       (SELECT COUNT(*)::text FROM visit_requests
        WHERE building_id = $1 AND status = 'expected'${visitFilter}) AS expected,
       (SELECT COUNT(*)::text FROM visit_requests
        WHERE building_id = $1 AND status = 'checked_in'${visitFilter}) AS checked_in,
       (SELECT COUNT(*)::text FROM access_passes
        WHERE building_id = $1 AND active = TRUE
        ${scope.role === 'resident' ? 'AND resident_id = $2' : ''}) AS passes,
       (SELECT COUNT(*)::text FROM security_logs
        WHERE building_id = $1 AND created_at::date = CURRENT_DATE) AS logs`,
    params
  )
  const r = rows[0]
  return {
    visitsToday: Number(r?.today ?? 0),
    visitsExpected: Number(r?.expected ?? 0),
    visitsCheckedIn: Number(r?.checked_in ?? 0),
    activePasses: Number(r?.passes ?? 0),
    logsToday: Number(r?.logs ?? 0),
  }
}

const visitSelect = `
  SELECT v.id, v.visitor_name AS "visitorName", COALESCE(v.document_id, '') AS "documentId",
         COALESCE(v.vehicle_plate, '') AS "vehiclePlate", v.expected_at::text AS "expectedAt",
         v.status, v.checked_in_at::text AS "checkedInAt", v.checked_out_at::text AS "checkedOutAt",
         COALESCE(v.notes, '') AS notes, v.host_resident_id::text AS "hostResidentId",
         u.name AS "hostName", un.number AS "unitNumber", v.created_at::text AS "createdAt"
  FROM visit_requests v
  LEFT JOIN users u ON u.id = v.host_resident_id
  LEFT JOIN units un ON un.id = v.unit_id
`

export async function listVisits(scope: AuthScope, status?: string): Promise<VisitRequest[]> {
  let query = `${visitSelect} WHERE v.building_id = $1`
  const params: unknown[] = [scope.buildingId]

  if (scope.role === 'resident') {
    params.push(scope.userId)
    query += ` AND v.host_resident_id = $${params.length}`
  }
  if (status) {
    params.push(status)
    query += ` AND v.status = $${params.length}`
  }
  query += ` ORDER BY v.expected_at DESC`

  const { rows } = await pool.query(query, params)
  return rows
}

export async function createVisit(scope: AuthScope, input: CreateVisitInput): Promise<VisitRequest> {
  let hostId = input.hostResidentId ?? null
  let unitId: string | null = null

  if (scope.role === 'resident') {
    hostId = scope.userId
    unitId = scope.unitId
  } else if (hostId) {
    const res = await pool.query(
      `SELECT unit_id FROM users WHERE id = $1 AND building_id = $2 AND role = 'resident'`,
      [hostId, scope.buildingId]
    )
    if (!res.rowCount) throw new Error('Residente anfitrión no válido')
    unitId = res.rows[0].unit_id
  }

  const id = nextId('vis')
  await pool.query(
    `INSERT INTO visit_requests (id, building_id, host_resident_id, unit_id, visitor_name, document_id, vehicle_plate, expected_at, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::timestamptz, $9)`,
    [
      id,
      scope.buildingId,
      hostId,
      unitId,
      input.visitorName,
      input.documentId ?? '',
      input.vehiclePlate ?? '',
      input.expectedAt,
      input.notes ?? '',
    ]
  )

  let unitLabel = ''
  if (unitId) {
    const u = await pool.query<{ number: string }>(`SELECT number FROM units WHERE id = $1`, [unitId])
    if (u.rows[0]?.number) unitLabel = ` → Depto ${u.rows[0].number}`
  }

  await appendLog(
    scope.buildingId,
    'visit',
    `Visita registrada: ${input.visitorName}${unitLabel}`,
    scope.userId,
    scope.name,
    id
  )

  const list = await listVisits(scope)
  return list.find((v) => v.id === id)!
}

export async function updateVisit(
  scope: AuthScope,
  id: string,
  input: UpdateVisitInput
): Promise<VisitRequest | null> {
  const existing = await pool.query(
    `SELECT id, visitor_name, status FROM visit_requests WHERE id = $1 AND building_id = $2`,
    [id, scope.buildingId]
  )
  if (!existing.rowCount) return null

  if (scope.role === 'resident') {
    const own = await pool.query(
      `SELECT id FROM visit_requests WHERE id = $1 AND host_resident_id = $2`,
      [id, scope.userId]
    )
    if (!own.rowCount) return null
    if (input.status && input.status !== 'expected') {
      throw new Error('Solo conserjería puede registrar ingreso o salida')
    }
  }

  const updates: string[] = []
  const params: unknown[] = [id, scope.buildingId]

  if (input.status) {
    params.push(input.status)
    updates.push(`status = $${params.length}`)
    if (input.status === 'checked_in') updates.push(`checked_in_at = NOW()`)
    if (input.status === 'checked_out') updates.push(`checked_out_at = NOW()`)
  }
  if (input.notes !== undefined) {
    params.push(input.notes)
    updates.push(`notes = $${params.length}`)
  }

  if (updates.length === 0) {
    const list = await listVisits(scope)
    return list.find((v) => v.id === id) ?? null
  }

  await pool.query(
    `UPDATE visit_requests SET ${updates.join(', ')} WHERE id = $1 AND building_id = $2`,
    params
  )

  if (input.status) {
    const name = existing.rows[0].visitor_name
    const msg =
      input.status === 'checked_in'
        ? `Ingreso: ${name}`
        : input.status === 'checked_out'
          ? `Salida: ${name}`
          : input.status === 'denied'
            ? `Acceso denegado: ${name}`
            : `Visita actualizada: ${name}`
    await appendLog(scope.buildingId, 'access', msg, scope.userId, scope.name, id)

    if (input.status === 'checked_in') {
      const visitRow = await pool.query<{ vehicle_plate: string }>(
        `SELECT COALESCE(vehicle_plate, '') AS vehicle_plate FROM visit_requests WHERE id = $1`,
        [id]
      )
      const plate = visitRow.rows[0]?.vehicle_plate
      if (plate?.trim()) {
        await handleVisitParkingCheckIn(scope, id, plate)
      }
    }
    if (input.status === 'checked_out') {
      await handleVisitParkingCheckOut(scope.buildingId, id)
    }
  }

  const list = await listVisits(scope)
  return list.find((v) => v.id === id) ?? null
}

export async function listAccessPasses(scope: AuthScope): Promise<AccessPass[]> {
  let query = `
    SELECT p.id, p.label, p.pass_type AS "passType", p.code,
           p.valid_until::text AS "validUntil", p.active,
           p.resident_id::text AS "residentId", u.name AS "residentName",
           un.number AS "unitNumber", p.created_at::date::text AS "createdAt"
    FROM access_passes p
    LEFT JOIN users u ON u.id = p.resident_id
    LEFT JOIN units un ON un.id = p.unit_id
    WHERE p.building_id = $1`
  const params: unknown[] = [scope.buildingId]

  if (scope.role === 'resident') {
    params.push(scope.userId)
    query += ` AND p.resident_id = $2`
  }
  query += ` ORDER BY p.active DESC, p.label`

  const { rows } = await pool.query(query, params)
  return rows
}

export async function createAccessPass(
  scope: AuthScope,
  input: CreateAccessPassInput
): Promise<AccessPass> {
  if (scope.role !== 'building') throw new Error('Solo administración puede crear pases')

  let residentId = input.residentId ?? null
  let unitId: string | null = null
  if (residentId) {
    const res = await pool.query(
      `SELECT unit_id FROM users WHERE id = $1 AND building_id = $2 AND role = 'resident'`,
      [residentId, scope.buildingId]
    )
    if (!res.rowCount) throw new Error('Residente no válido')
    unitId = res.rows[0].unit_id
  }

  const id = nextId('pass')
  await pool.query(
    `INSERT INTO access_passes (id, building_id, resident_id, unit_id, label, pass_type, code, valid_until)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::date)`,
    [
      id,
      scope.buildingId,
      residentId,
      unitId,
      input.label,
      input.passType,
      input.code,
      input.validUntil ?? null,
    ]
  )

  await appendLog(
    scope.buildingId,
    'access',
    `Pase creado: ${input.label} (${input.code})`,
    scope.userId,
    scope.name
  )

  const list = await listAccessPasses(scope)
  return list.find((p) => p.id === id)!
}

export async function updateAccessPass(
  scope: AuthScope,
  id: string,
  input: UpdateAccessPassInput
): Promise<AccessPass | null> {
  if (scope.role !== 'building') throw new Error('Solo administración puede modificar pases')

  const fields: string[] = []
  const params: unknown[] = [id, scope.buildingId]

  if (input.active !== undefined) {
    params.push(input.active)
    fields.push(`active = $${params.length}`)
  }
  if (input.label) {
    params.push(input.label)
    fields.push(`label = $${params.length}`)
  }
  if (fields.length === 0) {
    const list = await listAccessPasses(scope)
    return list.find((p) => p.id === id) ?? null
  }

  const { rowCount } = await pool.query(
    `UPDATE access_passes SET ${fields.join(', ')} WHERE id = $1 AND building_id = $2`,
    params
  )
  if (!rowCount) return null

  const list = await listAccessPasses(scope)
  return list.find((p) => p.id === id) ?? null
}

export async function listSecurityLogs(scope: AuthScope, limit = 50): Promise<SecurityLog[]> {
  let query = `
    SELECT id, event_type AS "eventType", message, COALESCE(actor_name, '') AS "actorName",
           visit_id AS "visitId", created_at::text AS "createdAt"
    FROM security_logs WHERE building_id = $1`
  const params: unknown[] = [scope.buildingId]

  if (scope.role === 'resident') {
    params.push(scope.userId)
    query += ` AND (visit_id IN (SELECT id FROM visit_requests WHERE host_resident_id = $2) OR event_type = 'incident')`
  }

  params.push(limit)
  query += ` ORDER BY created_at DESC LIMIT $${params.length}`

  const { rows } = await pool.query(query, params)
  return rows
}

export async function createSecurityLog(
  scope: AuthScope,
  input: CreateLogInput
): Promise<SecurityLog> {
  if (scope.role !== 'building') throw new Error('Solo administración puede registrar en bitácora')

  const id = nextId('log')
  await pool.query(
    `INSERT INTO security_logs (id, building_id, event_type, message, actor_user_id, actor_name)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [id, scope.buildingId, input.eventType, input.message, scope.userId, scope.name]
  )

  const logs = await listSecurityLogs(scope, 1)
  return logs[0]!
}

export function toAuthScope(auth: {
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
