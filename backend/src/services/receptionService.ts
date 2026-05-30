import { pool } from '../config/db.js'
import type { AuthScope } from '../types/security.js'
import type {
  CreateParcelInput,
  ParcelDelivery,
  ParcelStatus,
  ReceptionDeskPayload,
  UpdateParcelInput,
} from '../types/reception.js'
import { isBuildingStaff } from '../utils/roles.js'
import type { UserRole } from '../types/auth.js'
import { getSecurityStats, listSecurityLogs, listVisits } from './securityService.js'

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}`
}

const parcelSelect = `
  SELECT p.id, p.carrier, p.description, p.tracking_code AS "trackingCode", p.status,
         p.resident_id::text AS "residentId", u.name AS "residentName", un.number AS "unitNumber",
         p.received_by_name AS "receivedByName", p.notified_at::text AS "notifiedAt",
         p.picked_up_at::text AS "pickedUpAt", p.created_at::text AS "createdAt"
  FROM parcel_deliveries p
  JOIN users u ON u.id = p.resident_id
  LEFT JOIN units un ON un.id = p.unit_id
`

async function appendLog(
  buildingId: string,
  eventType: string,
  message: string,
  actorUserId: string | null,
  actorName: string
): Promise<void> {
  await pool.query(
    `INSERT INTO security_logs (id, building_id, event_type, message, actor_user_id, actor_name)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [nextId('log'), buildingId, eventType, message, actorUserId, actorName]
  )
}

async function notifyResident(
  buildingId: string,
  residentId: string,
  kind: string,
  title: string,
  message: string,
  refId: string
): Promise<void> {
  await pool.query(
    `INSERT INTO resident_notifications (id, building_id, resident_id, kind, title, message, ref_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [nextId('ntf'), buildingId, residentId, kind, title, message, refId]
  )
}

export async function getReceptionDesk(scope: AuthScope): Promise<ReceptionDeskPayload> {
  const buildingId = scope.buildingId

  const [buildingRes, securityStats, visits, parcels, logs, residentsRes] = await Promise.all([
    pool.query<{
      id: string
      name: string
      address: string
      city: string
      units_count: number
      status: string
    }>(`SELECT id, name, address, city, units_count, status::text FROM buildings WHERE id = $1`, [
      buildingId,
    ]),
    getSecurityStats(scope),
    listVisits(scope),
    listParcels(scope, 'active'),
    listSecurityLogs(scope, 20),
    pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM users
       WHERE building_id = $1 AND role = 'resident' AND active = true`,
      [buildingId]
    ),
  ])

  const b = buildingRes.rows[0]
  const today = new Date().toISOString().slice(0, 10)
  const visitsToday = visits.filter((v) => v.expectedAt.slice(0, 10) === today)

  const parcelCounts = await pool.query<{
    pending: string
    notified: string
    today: string
  }>(
    `SELECT
       (SELECT COUNT(*)::text FROM parcel_deliveries WHERE building_id = $1 AND status = 'pending') AS pending,
       (SELECT COUNT(*)::text FROM parcel_deliveries WHERE building_id = $1 AND status = 'notified') AS notified,
       (SELECT COUNT(*)::text FROM parcel_deliveries WHERE building_id = $1 AND created_at::date = CURRENT_DATE) AS today`,
    [buildingId]
  )
  const pc = parcelCounts.rows[0]

  return {
    building: {
      id: b?.id ?? buildingId,
      name: b?.name ?? 'Edificio',
      address: b?.address ?? '',
      city: b?.city ?? '',
      unitsCount: b?.units_count ?? 0,
      status: b?.status ?? 'active',
      connected: true,
    },
    stats: {
      visitsToday: securityStats.visitsToday,
      visitsExpected: securityStats.visitsExpected,
      visitsCheckedIn: securityStats.visitsCheckedIn,
      parcelsPending: Number(pc?.pending ?? 0),
      parcelsNotified: Number(pc?.notified ?? 0),
      parcelsToday: Number(pc?.today ?? 0),
      residentsActive: Number(residentsRes.rows[0]?.count ?? 0),
      unitsTotal: b?.units_count ?? 0,
    },
    visits: visitsToday.length > 0 ? visitsToday : visits.slice(0, 12),
    parcels,
    recentActivity: logs,
  }
}

export async function listParcels(
  scope: AuthScope,
  filter?: 'active' | 'all'
): Promise<ParcelDelivery[]> {
  let query = `${parcelSelect} WHERE p.building_id = $1`
  const params: unknown[] = [scope.buildingId]

  if (scope.role === 'resident') {
    params.push(scope.userId)
    query += ` AND p.resident_id = $${params.length}`
  }

  if (filter === 'active') {
    query += ` AND p.status IN ('pending', 'notified')`
  }

  query += ` ORDER BY
    CASE p.status WHEN 'pending' THEN 0 WHEN 'notified' THEN 1 ELSE 2 END,
    p.created_at DESC`

  const { rows } = await pool.query(query, params)
  return rows
}

export async function createParcel(scope: AuthScope, input: CreateParcelInput): Promise<ParcelDelivery> {
  if (!isBuildingStaff(scope.role as UserRole)) {
    throw new Error('Solo recepción puede registrar encargos')
  }

  const res = await pool.query<{ unit_id: string | null; name: string }>(
    `SELECT unit_id, name FROM users WHERE id = $1 AND building_id = $2 AND role = 'resident'`,
    [input.residentId, scope.buildingId]
  )
  if (!res.rowCount) throw new Error('Residente no válido para este edificio')

  const resident = res.rows[0]
  const id = nextId('pkg')

  await pool.query(
    `INSERT INTO parcel_deliveries (id, building_id, unit_id, resident_id, carrier, description, tracking_code, received_by, received_by_name)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [
      id,
      scope.buildingId,
      resident.unit_id,
      input.residentId,
      input.carrier.trim(),
      input.description.trim(),
      input.trackingCode?.trim() ?? '',
      scope.userId,
      scope.name,
    ]
  )

  let unitLabel = ''
  if (resident.unit_id) {
    const u = await pool.query<{ number: string }>(`SELECT number FROM units WHERE id = $1`, [
      resident.unit_id,
    ])
    unitLabel = u.rows[0]?.number ? ` → Depto ${u.rows[0].number}` : ''
  }

  await appendLog(
    scope.buildingId,
    'parcel',
    `Encargo recibido (${input.carrier}) para ${resident.name}${unitLabel}`,
    scope.userId,
    scope.name
  )

  const list = await listParcels(scope, 'all')
  return list.find((p) => p.id === id)!
}

export async function updateParcel(
  scope: AuthScope,
  id: string,
  input: UpdateParcelInput
): Promise<ParcelDelivery | null> {
  if (!isBuildingStaff(scope.role as UserRole)) throw new Error('Solo recepción puede actualizar encargos')

  const existing = await pool.query<{ status: ParcelStatus; resident_id: string }>(
    `SELECT status, resident_id::text FROM parcel_deliveries WHERE id = $1 AND building_id = $2`,
    [id, scope.buildingId]
  )
  if (!existing.rowCount) return null

  const updates: string[] = []
  const params: unknown[] = [id, scope.buildingId]

  if (input.status === 'picked_up') {
    updates.push(`status = 'picked_up'`, `picked_up_at = NOW()`)
  } else if (input.status) {
    params.push(input.status)
    updates.push(`status = $${params.length}`)
  }

  if (updates.length === 0) {
    const list = await listParcels(scope, 'all')
    return list.find((p) => p.id === id) ?? null
  }

  await pool.query(
    `UPDATE parcel_deliveries SET ${updates.join(', ')} WHERE id = $1 AND building_id = $2`,
    params
  )

  if (input.status === 'picked_up') {
    await appendLog(scope.buildingId, 'parcel', `Encargo retirado por residente`, scope.userId, scope.name)
  }

  const list = await listParcels(scope, 'all')
  return list.find((p) => p.id === id) ?? null
}

export async function notifyParcelResident(scope: AuthScope, id: string): Promise<ParcelDelivery | null> {
  if (!isBuildingStaff(scope.role as UserRole)) throw new Error('Solo recepción puede notificar')

  const { rows } = await pool.query<{
    id: string
    carrier: string
    description: string
    resident_id: string
    resident_name: string
    unit_number: string | null
    status: ParcelStatus
  }>(
    `SELECT p.id, p.carrier, p.description, p.resident_id::text, u.name AS resident_name,
            un.number AS unit_number, p.status
     FROM parcel_deliveries p
     JOIN users u ON u.id = p.resident_id
     LEFT JOIN units un ON un.id = p.unit_id
     WHERE p.id = $1 AND p.building_id = $2`,
    [id, scope.buildingId]
  )
  const row = rows[0]
  if (!row) return null
  if (row.status === 'picked_up') throw new Error('El encargo ya fue retirado')

  await pool.query(
    `UPDATE parcel_deliveries SET status = 'notified', notified_at = NOW() WHERE id = $1`,
    [id]
  )

  const unitPart = row.unit_number ? ` (Depto ${row.unit_number})` : ''
  const title = `Encargo en conserjería`
  const message = `${row.carrier}: ${row.description}${unitPart}. Pasa a retirarlo cuando puedas.`

  await notifyResident(scope.buildingId, row.resident_id, 'parcel', title, message, id)
  await appendLog(
    scope.buildingId,
    'parcel',
    `Notificación enviada a ${row.resident_name}${unitPart} — ${row.carrier}`,
    scope.userId,
    scope.name
  )

  const list = await listParcels(scope, 'all')
  return list.find((p) => p.id === id) ?? null
}

export function toReceptionScope(auth: {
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
    userId: auth.userId,
    buildingId: auth.buildingId,
    unitId: auth.unitId,
    name: auth.name,
  }
}
