import { pool } from '../config/db.js'
import type { AuthScope } from '../types/security.js'
import type {
  CreateAssignmentInput,
  CreateBlacklistInput,
  CreateSessionInput,
  CreateSpotInput,
  CreateVehicleInput,
  CreateZoneInput,
  ParkingAssignment,
  ParkingDeskPayload,
  ParkingDeskStats,
  ParkingMyPayload,
  ParkingSession,
  ParkingSpot,
  ParkingZone,
  PlateBlacklistEntry,
  UpdateSessionInput,
  UpdateSpotInput,
  Vehicle,
} from '../types/parking.js'
import { isBuildingStaff } from '../utils/roles.js'

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}`
}

function normalizePlate(plate: string): string {
  return plate.replace(/\s+/g, '').toUpperCase()
}

async function appendParkingLog(
  buildingId: string,
  message: string,
  actorUserId: string | null,
  actorName: string,
  visitId?: string | null
): Promise<void> {
  await pool.query(
    `INSERT INTO security_logs (id, building_id, event_type, message, actor_user_id, actor_name, visit_id)
     VALUES ($1, $2, 'access', $3, $4, $5, $6)`,
    [nextId('log'), buildingId, message, actorUserId, actorName, visitId ?? null]
  )
}

const sessionSelect = `
  SELECT s.id, s.plate, s.spot_id AS "spotId", ps.code AS "spotCode",
         s.session_type::text AS "sessionType", s.status::text AS status,
         s.visit_id AS "visitId", s.host_resident_id AS "hostResidentId",
         u.name AS "hostName", un.number AS "unitNumber",
         COALESCE(s.driver_name, '') AS "driverName",
         s.entry_at::text AS "entryAt", s.exit_at::text AS "exitAt",
         s.max_hours AS "maxHours", COALESCE(s.notes, '') AS notes,
         EXTRACT(EPOCH FROM (COALESCE(s.exit_at, NOW()) - s.entry_at)) / 60 AS "minutesInside",
         (s.status = 'active' AND s.entry_at + (s.max_hours || ' hours')::interval < NOW()) AS "isOverdue"
  FROM parking_sessions s
  LEFT JOIN parking_spots ps ON ps.id = s.spot_id
  LEFT JOIN users u ON u.id = s.host_resident_id
  LEFT JOIN units un ON un.id = s.unit_id
`

export async function isPlateBlacklisted(buildingId: string, plate: string): Promise<boolean> {
  const normalized = normalizePlate(plate)
  const { rowCount } = await pool.query(
    `SELECT 1 FROM parking_plate_blacklist WHERE building_id = $1 AND UPPER(REPLACE(plate, ' ', '')) = $2`,
    [buildingId, normalized]
  )
  return (rowCount ?? 0) > 0
}

export async function hasActiveSession(buildingId: string, plate: string): Promise<boolean> {
  const normalized = normalizePlate(plate)
  const { rowCount } = await pool.query(
    `SELECT 1 FROM parking_sessions
     WHERE building_id = $1 AND status = 'active' AND UPPER(REPLACE(plate, ' ', '')) = $2`,
    [buildingId, normalized]
  )
  return (rowCount ?? 0) > 0
}

export async function findAvailableVisitorSpot(buildingId: string): Promise<string | null> {
  const { rows } = await pool.query<{ id: string }>(
    `SELECT ps.id FROM parking_spots ps
     WHERE ps.building_id = $1
       AND ps.spot_type = 'visitor'
       AND ps.status = 'available'
       AND NOT EXISTS (
         SELECT 1 FROM parking_sessions s
         WHERE s.spot_id = ps.id AND s.status = 'active'
       )
     ORDER BY ps.code
     LIMIT 1`,
    [buildingId]
  )
  return rows[0]?.id ?? null
}

async function setSpotStatus(spotId: string | null, status: 'available' | 'occupied'): Promise<void> {
  if (!spotId) return
  await pool.query(`UPDATE parking_spots SET status = $2::parking_spot_status WHERE id = $1`, [
    spotId,
    status,
  ])
}

export async function getParkingDesk(scope: AuthScope): Promise<ParkingDeskPayload> {
  const buildingId = scope.buildingId

  const statsRes = await pool.query<{
    visitor_total: string
    visitor_free: string
    inside: string
    visits_vehicle: string
    sessions_today: string
    overdue: string
  }>(
    `SELECT
       (SELECT COUNT(*)::text FROM parking_spots WHERE building_id = $1 AND spot_type = 'visitor') AS visitor_total,
       (SELECT COUNT(*)::text FROM parking_spots ps
        WHERE ps.building_id = $1 AND ps.spot_type = 'visitor' AND ps.status = 'available'
          AND NOT EXISTS (SELECT 1 FROM parking_sessions s WHERE s.spot_id = ps.id AND s.status = 'active')) AS visitor_free,
       (SELECT COUNT(*)::text FROM parking_sessions WHERE building_id = $1 AND status = 'active') AS inside,
       (SELECT COUNT(*)::text FROM visit_requests
        WHERE building_id = $1 AND expected_at::date = CURRENT_DATE AND COALESCE(vehicle_plate, '') <> '') AS visits_vehicle,
       (SELECT COUNT(*)::text FROM parking_sessions
        WHERE building_id = $1 AND entry_at::date = CURRENT_DATE) AS sessions_today,
       (SELECT COUNT(*)::text FROM parking_sessions
        WHERE building_id = $1 AND status = 'active'
          AND entry_at + (max_hours || ' hours')::interval < NOW()) AS overdue`,
    [buildingId]
  )
  const r = statsRes.rows[0]
  const stats: ParkingDeskStats = {
    visitorSpotsTotal: Number(r?.visitor_total ?? 0),
    visitorSpotsFree: Number(r?.visitor_free ?? 0),
    vehiclesInside: Number(r?.inside ?? 0),
    visitsWithVehicleToday: Number(r?.visits_vehicle ?? 0),
    sessionsToday: Number(r?.sessions_today ?? 0),
    overdueSessions: Number(r?.overdue ?? 0),
  }

  const activeRes = await pool.query<ParkingSession>(
    `${sessionSelect} WHERE s.building_id = $1 AND s.status = 'active' ORDER BY s.entry_at DESC`,
    [buildingId]
  )

  const spotsRes = await pool.query<ParkingSpot>(
    `SELECT ps.id, ps.code, ps.zone_id AS "zoneId", COALESCE(pz.name, '') AS "zoneName",
            ps.spot_type::text AS "spotType", ps.status::text AS status, COALESCE(ps.notes, '') AS notes,
            (SELECT un.number FROM parking_assignments pa
             JOIN units un ON un.id = pa.unit_id
             WHERE pa.spot_id = ps.id AND (pa.active_until IS NULL OR pa.active_until >= CURRENT_DATE)
             LIMIT 1) AS "assignedUnitNumber",
            (SELECT s.plate FROM parking_sessions s
             WHERE s.spot_id = ps.id AND s.status = 'active' LIMIT 1) AS "activeSessionPlate"
     FROM parking_spots ps
     LEFT JOIN parking_zones pz ON pz.id = ps.zone_id
     WHERE ps.building_id = $1 AND ps.spot_type = 'visitor'
     ORDER BY ps.code`,
    [buildingId]
  )

  const recentRes = await pool.query<ParkingSession>(
    `${sessionSelect} WHERE s.building_id = $1 AND s.status = 'completed'
     AND s.entry_at::date = CURRENT_DATE
     ORDER BY s.exit_at DESC NULLS LAST LIMIT 15`,
    [buildingId]
  )

  return {
    stats,
    activeSessions: activeRes.rows,
    visitorSpots: spotsRes.rows,
    recentSessions: recentRes.rows,
  }
}

export async function listZones(scope: AuthScope): Promise<ParkingZone[]> {
  const { rows } = await pool.query<ParkingZone>(
    `SELECT z.id, z.name, COALESCE(z.level, '') AS level, z.sort_order AS "sortOrder",
            (SELECT COUNT(*)::int FROM parking_spots ps WHERE ps.zone_id = z.id) AS "spotCount"
     FROM parking_zones z
     WHERE z.building_id = $1
     ORDER BY z.sort_order, z.name`,
    [scope.buildingId]
  )
  return rows
}

export async function createZone(scope: AuthScope, input: CreateZoneInput): Promise<ParkingZone> {
  if (scope.role !== 'building') throw new Error('Solo administración puede crear zonas')
  const id = nextId('pzone')
  await pool.query(
    `INSERT INTO parking_zones (id, building_id, name, level, sort_order)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, scope.buildingId, input.name, input.level ?? '', input.sortOrder ?? 0]
  )
  const zones = await listZones(scope)
  return zones.find((z) => z.id === id)!
}

export async function listSpots(
  scope: AuthScope,
  opts?: { spotType?: string; zoneId?: string }
): Promise<ParkingSpot[]> {
  let query = `
    SELECT ps.id, ps.code, ps.zone_id AS "zoneId", COALESCE(pz.name, '') AS "zoneName",
           ps.spot_type::text AS "spotType", ps.status::text AS status, COALESCE(ps.notes, '') AS notes,
           (SELECT un.number FROM parking_assignments pa
            JOIN units un ON un.id = pa.unit_id
            WHERE pa.spot_id = ps.id AND (pa.active_until IS NULL OR pa.active_until >= CURRENT_DATE)
            LIMIT 1) AS "assignedUnitNumber",
           (SELECT s.plate FROM parking_sessions s
            WHERE s.spot_id = ps.id AND s.status = 'active' LIMIT 1) AS "activeSessionPlate"
    FROM parking_spots ps
    LEFT JOIN parking_zones pz ON pz.id = ps.zone_id
    WHERE ps.building_id = $1`
  const params: unknown[] = [scope.buildingId]

  if (opts?.spotType) {
    params.push(opts.spotType)
    query += ` AND ps.spot_type = $${params.length}::parking_spot_type`
  }
  if (opts?.zoneId) {
    params.push(opts.zoneId)
    query += ` AND ps.zone_id = $${params.length}`
  }
  query += ` ORDER BY ps.code`

  const { rows } = await pool.query(query, params)
  return rows
}

export async function createSpot(scope: AuthScope, input: CreateSpotInput): Promise<ParkingSpot> {
  if (scope.role !== 'building') throw new Error('Solo administración puede crear plazas')
  const id = nextId('pspot')
  await pool.query(
    `INSERT INTO parking_spots (id, building_id, zone_id, code, spot_type, status, notes)
     VALUES ($1, $2, $3, $4, $5::parking_spot_type, $6::parking_spot_status, $7)`,
    [
      id,
      scope.buildingId,
      input.zoneId ?? null,
      input.code.toUpperCase(),
      input.spotType,
      input.status ?? 'available',
      input.notes ?? '',
    ]
  )
  const spots = await listSpots(scope)
  return spots.find((s) => s.id === id)!
}

export async function updateSpot(
  scope: AuthScope,
  id: string,
  input: UpdateSpotInput
): Promise<ParkingSpot | null> {
  if (scope.role !== 'building') throw new Error('Solo administración puede modificar plazas')

  const fields: string[] = []
  const params: unknown[] = [id, scope.buildingId]

  if (input.status) {
    params.push(input.status)
    fields.push(`status = $${params.length}::parking_spot_status`)
  }
  if (input.spotType) {
    params.push(input.spotType)
    fields.push(`spot_type = $${params.length}::parking_spot_type`)
  }
  if (input.notes !== undefined) {
    params.push(input.notes)
    fields.push(`notes = $${params.length}`)
  }
  if (input.zoneId !== undefined) {
    params.push(input.zoneId)
    fields.push(`zone_id = $${params.length}`)
  }

  if (fields.length === 0) {
    const spots = await listSpots(scope)
    return spots.find((s) => s.id === id) ?? null
  }

  const { rowCount } = await pool.query(
    `UPDATE parking_spots SET ${fields.join(', ')} WHERE id = $1 AND building_id = $2`,
    params
  )
  if (!rowCount) return null
  const spots = await listSpots(scope)
  return spots.find((s) => s.id === id) ?? null
}

export async function listAssignments(scope: AuthScope): Promise<ParkingAssignment[]> {
  const { rows } = await pool.query(
    `SELECT pa.id, pa.spot_id AS "spotId", ps.code AS "spotCode",
            pa.unit_id AS "unitId", un.number AS "unitNumber",
            pa.active_from::text AS "activeFrom", pa.active_until::text AS "activeUntil",
            COALESCE(pa.notes, '') AS notes
     FROM parking_assignments pa
     JOIN parking_spots ps ON ps.id = pa.spot_id
     JOIN units un ON un.id = pa.unit_id
     WHERE pa.building_id = $1
     ORDER BY ps.code`,
    [scope.buildingId]
  )
  return rows
}

export async function createAssignment(
  scope: AuthScope,
  input: CreateAssignmentInput
): Promise<ParkingAssignment> {
  if (scope.role !== 'building') throw new Error('Solo administración puede asignar plazas')

  const spot = await pool.query(
    `SELECT id FROM parking_spots WHERE id = $1 AND building_id = $2`,
    [input.spotId, scope.buildingId]
  )
  if (!spot.rowCount) throw new Error('Plaza no válida')

  const unit = await pool.query(
    `SELECT id FROM units WHERE id = $1 AND building_id = $2`,
    [input.unitId, scope.buildingId]
  )
  if (!unit.rowCount) throw new Error('Unidad no válida')

  const id = nextId('passign')
  await pool.query(
    `INSERT INTO parking_assignments (id, building_id, spot_id, unit_id, active_from, active_until, notes)
     VALUES ($1, $2, $3, $4, $5::date, $6::date, $7)`,
    [
      id,
      scope.buildingId,
      input.spotId,
      input.unitId,
      input.activeFrom ?? new Date().toISOString().slice(0, 10),
      input.activeUntil ?? null,
      input.notes ?? '',
    ]
  )

  const list = await listAssignments(scope)
  return list.find((a) => a.id === id)!
}

export async function deleteAssignment(scope: AuthScope, id: string): Promise<boolean> {
  if (scope.role !== 'building') throw new Error('Solo administración puede eliminar asignaciones')
  const { rowCount } = await pool.query(
    `DELETE FROM parking_assignments WHERE id = $1 AND building_id = $2`,
    [id, scope.buildingId]
  )
  return (rowCount ?? 0) > 0
}

export async function listVehicles(scope: AuthScope, residentId?: string): Promise<Vehicle[]> {
  let query = `
    SELECT v.id, v.resident_id AS "residentId", u.name AS "residentName",
           COALESCE(un.number, '') AS "unitNumber", v.plate, COALESCE(v.label, '') AS label,
           v.is_primary AS "isPrimary"
    FROM vehicles v
    JOIN users u ON u.id = v.resident_id
    LEFT JOIN units un ON un.id = u.unit_id
    WHERE v.building_id = $1`
  const params: unknown[] = [scope.buildingId]

  if (scope.role === 'resident') {
    params.push(scope.userId)
    query += ` AND v.resident_id = $2`
  } else if (residentId) {
    params.push(residentId)
    query += ` AND v.resident_id = $2`
  }
  query += ` ORDER BY v.is_primary DESC, v.plate`

  const { rows } = await pool.query(query, params)
  return rows
}

export async function createVehicle(scope: AuthScope, input: CreateVehicleInput): Promise<Vehicle> {
  const residentId = scope.role === 'resident' ? scope.userId : null
  if (!residentId && scope.role !== 'building') {
    throw new Error('No autorizado')
  }
  const targetResidentId = residentId ?? scope.userId

  if (scope.role === 'resident' && !input.plate) {
    throw new Error('Patente requerida')
  }

  const plate = normalizePlate(input.plate)
  if (await isPlateBlacklisted(scope.buildingId, plate)) {
    throw new Error('Patente en lista negra')
  }

  const id = nextId('veh')
  const rid = scope.role === 'resident' ? scope.userId : targetResidentId

  if (scope.role === 'resident') {
    if (input.isPrimary) {
      await pool.query(`UPDATE vehicles SET is_primary = FALSE WHERE resident_id = $1`, [scope.userId])
    }
    await pool.query(
      `INSERT INTO vehicles (id, building_id, resident_id, plate, label, is_primary)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, scope.buildingId, scope.userId, plate, input.label ?? '', input.isPrimary ?? false]
    )
    await pool.query(`UPDATE users SET vehicle_plate = $1 WHERE id = $2`, [plate, scope.userId])
  } else {
    throw new Error('Use el endpoint de residente o admin con residentId')
  }

  const list = await listVehicles(scope)
  return list.find((v) => v.id === id)!
}

export async function createVehicleForResident(
  scope: AuthScope,
  residentId: string,
  input: CreateVehicleInput
): Promise<Vehicle> {
  if (!isBuildingStaff(scope.role)) throw new Error('Solo personal del edificio puede registrar vehículos')

  const res = await pool.query(
    `SELECT id FROM users WHERE id = $1 AND building_id = $2 AND role = 'resident'`,
    [residentId, scope.buildingId]
  )
  if (!res.rowCount) throw new Error('Residente no válido')

  const plate = normalizePlate(input.plate)
  if (await isPlateBlacklisted(scope.buildingId, plate)) {
    throw new Error('Patente en lista negra')
  }

  const id = nextId('veh')
  if (input.isPrimary) {
    await pool.query(`UPDATE vehicles SET is_primary = FALSE WHERE resident_id = $1`, [residentId])
  }
  await pool.query(
    `INSERT INTO vehicles (id, building_id, resident_id, plate, label, is_primary)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [id, scope.buildingId, residentId, plate, input.label ?? '', input.isPrimary ?? false]
  )

  const list = await listVehicles(scope, residentId)
  return list.find((v) => v.id === id)!
}

export async function deleteVehicle(scope: AuthScope, id: string): Promise<boolean> {
  let query = `DELETE FROM vehicles WHERE id = $1 AND building_id = $2`
  const params: unknown[] = [id, scope.buildingId]
  if (scope.role === 'resident') {
    params.push(scope.userId)
    query += ` AND resident_id = $3`
  } else if (scope.role !== 'building') {
    throw new Error('No autorizado')
  }
  const { rowCount } = await pool.query(query, params)
  return (rowCount ?? 0) > 0
}

export async function listSessions(
  scope: AuthScope,
  opts?: { status?: string; limit?: number }
): Promise<ParkingSession[]> {
  let query = `${sessionSelect} WHERE s.building_id = $1`
  const params: unknown[] = [scope.buildingId]

  if (scope.role === 'resident') {
    params.push(scope.userId)
    query += ` AND (s.host_resident_id = $${params.length} OR s.vehicle_id IN (SELECT id FROM vehicles WHERE resident_id = $${params.length}))`
  }

  if (opts?.status) {
    params.push(opts.status)
    query += ` AND s.status = $${params.length}::parking_session_status`
  }

  const limit = opts?.limit ?? 100
  params.push(limit)
  query += ` ORDER BY s.entry_at DESC LIMIT $${params.length}`

  const { rows } = await pool.query(query, params)
  return rows
}

export async function createSession(
  scope: AuthScope,
  input: CreateSessionInput
): Promise<ParkingSession> {
  if (!isBuildingStaff(scope.role)) {
    throw new Error('Solo conserjería puede registrar ingreso vehicular')
  }

  const plate = normalizePlate(input.plate)
  if (!plate) throw new Error('Patente requerida')
  if (await isPlateBlacklisted(scope.buildingId, plate)) {
    throw new Error('Patente en lista negra — contacte administración')
  }
  if (await hasActiveSession(scope.buildingId, plate)) {
    throw new Error('Ya existe un ingreso activo para esta patente')
  }

  let spotId = input.spotId ?? null
  let sessionType = input.sessionType ?? 'visitor'
  let hostResidentId = input.hostResidentId ?? null
  let unitId: string | null = null
  let vehicleId: string | null = null
  let driverName = input.driverName ?? ''

  const vehicleRes = await pool.query<{ id: string; resident_id: string }>(
    `SELECT id, resident_id FROM vehicles
     WHERE building_id = $1 AND UPPER(REPLACE(plate, ' ', '')) = $2`,
    [scope.buildingId, plate]
  )
  if (vehicleRes.rowCount) {
    vehicleId = vehicleRes.rows[0].id
    hostResidentId = vehicleRes.rows[0].resident_id
    sessionType = 'resident'
    const u = await pool.query<{ unit_id: string }>(
      `SELECT unit_id FROM users WHERE id = $1`,
      [hostResidentId]
    )
    unitId = u.rows[0]?.unit_id ?? null

    const assignRes = await pool.query<{ spot_id: string }>(
      `SELECT pa.spot_id FROM parking_assignments pa
       JOIN parking_spots ps ON ps.id = pa.spot_id
       WHERE pa.unit_id = $1 AND ps.spot_type IN ('resident', 'ev')
         AND (pa.active_until IS NULL OR pa.active_until >= CURRENT_DATE)
       LIMIT 1`,
      [unitId]
    )
    if (assignRes.rowCount && !spotId) {
      spotId = assignRes.rows[0].spot_id
    }
  }

  if (input.visitId) {
    const visit = await pool.query<{
      host_resident_id: string
      unit_id: string
      visitor_name: string
      vehicle_plate: string
    }>(
      `SELECT host_resident_id, unit_id, visitor_name, vehicle_plate
       FROM visit_requests WHERE id = $1 AND building_id = $2`,
      [input.visitId, scope.buildingId]
    )
    if (visit.rowCount) {
      hostResidentId = visit.rows[0].host_resident_id
      unitId = visit.rows[0].unit_id
      if (!driverName) driverName = visit.rows[0].visitor_name
      sessionType = 'visitor'
    }
  }

  if (sessionType === 'visitor' && !spotId && input.autoAssignVisitor !== false) {
    spotId = await findAvailableVisitorSpot(scope.buildingId)
    if (!spotId && sessionType === 'visitor') {
      throw new Error('No hay plazas de visita disponibles')
    }
  }

  if (hostResidentId && !unitId) {
    const u = await pool.query<{ unit_id: string }>(
      `SELECT unit_id FROM users WHERE id = $1`,
      [hostResidentId]
    )
    unitId = u.rows[0]?.unit_id ?? null
  }

  const id = nextId('psess')
  await pool.query(
    `INSERT INTO parking_sessions (
       id, building_id, spot_id, plate, session_type, status, visit_id,
       host_resident_id, unit_id, vehicle_id, driver_name, max_hours, notes, created_by
     ) VALUES ($1, $2, $3, $4, $5::parking_session_type, 'active', $6, $7, $8, $9, $10, $11, $12, $13)`,
    [
      id,
      scope.buildingId,
      spotId,
      plate,
      sessionType,
      input.visitId ?? null,
      hostResidentId,
      unitId,
      vehicleId,
      driverName,
      input.maxHours ?? 4,
      input.notes ?? '',
      scope.userId,
    ]
  )

  if (spotId) await setSpotStatus(spotId, 'occupied')

  const spotCode = spotId
    ? (await pool.query<{ code: string }>(`SELECT code FROM parking_spots WHERE id = $1`, [spotId]))
        .rows[0]?.code
    : null

  await appendParkingLog(
    scope.buildingId,
    `Ingreso vehicular: ${plate}${spotCode ? ` → ${spotCode}` : ''}`,
    scope.userId,
    scope.name,
    input.visitId ?? null
  )

  if (hostResidentId && sessionType === 'visitor') {
    await pool.query(
      `INSERT INTO resident_notifications (id, building_id, resident_id, kind, title, message, ref_id)
       VALUES ($1, $2, $3, 'parking', $4, $5, $6)`,
      [
        nextId('ntf'),
        scope.buildingId,
        hostResidentId,
        'Visita con vehículo',
        `Su visita ingresó con patente ${plate}${spotCode ? ` · Plaza ${spotCode}` : ''}`,
        id,
      ]
    )
  }

  const sessions = await listSessions(scope, { status: 'active' })
  return sessions.find((s) => s.id === id)!
}

export async function updateSession(
  scope: AuthScope,
  id: string,
  input: UpdateSessionInput
): Promise<ParkingSession | null> {
  if (!isBuildingStaff(scope.role)) {
    throw new Error('Solo conserjería puede actualizar sesiones')
  }

  const existing = await pool.query<{ spot_id: string | null; plate: string; status: string }>(
    `SELECT spot_id, plate, status::text FROM parking_sessions WHERE id = $1 AND building_id = $2`,
    [id, scope.buildingId]
  )
  if (!existing.rowCount) return null

  const oldSpotId = existing.rows[0].spot_id
  const plate = existing.rows[0].plate

  if (input.status === 'completed' || input.status === 'cancelled') {
    await pool.query(
      `UPDATE parking_sessions SET status = $3::parking_session_status, exit_at = COALESCE($4::timestamptz, NOW())
       WHERE id = $1 AND building_id = $2`,
      [id, scope.buildingId, input.status, input.exitAt ?? null]
    )
    if (oldSpotId) await setSpotStatus(oldSpotId, 'available')

    const msg =
      input.status === 'completed'
        ? `Salida vehicular: ${plate}`
        : `Sesión cancelada: ${plate}`
    await appendParkingLog(scope.buildingId, msg, scope.userId, scope.name)
  } else if (input.spotId !== undefined) {
    if (oldSpotId) await setSpotStatus(oldSpotId, 'available')
    await pool.query(`UPDATE parking_sessions SET spot_id = $3 WHERE id = $1 AND building_id = $2`, [
      id,
      scope.buildingId,
      input.spotId,
    ])
    if (input.spotId) await setSpotStatus(input.spotId, 'occupied')
  } else if (input.notes !== undefined) {
    await pool.query(`UPDATE parking_sessions SET notes = $3 WHERE id = $1 AND building_id = $2`, [
      id,
      scope.buildingId,
      input.notes,
    ])
  }

  const sessions = await listSessions(scope, { limit: 200 })
  return sessions.find((s) => s.id === id) ?? null
}

export async function getParkingMy(scope: AuthScope): Promise<ParkingMyPayload> {
  const vehicles = await listVehicles(scope)

  let assignments: ParkingAssignment[] = []
  if (scope.unitId) {
    const assignmentsRes = await pool.query<ParkingAssignment>(
      `SELECT pa.id, pa.spot_id AS "spotId", ps.code AS "spotCode",
              pa.unit_id AS "unitId", un.number AS "unitNumber",
              pa.active_from::text AS "activeFrom", pa.active_until::text AS "activeUntil",
              COALESCE(pa.notes, '') AS notes
       FROM parking_assignments pa
       JOIN parking_spots ps ON ps.id = pa.spot_id
       JOIN units un ON un.id = pa.unit_id
       WHERE pa.building_id = $1 AND pa.unit_id = $2
         AND (pa.active_until IS NULL OR pa.active_until >= CURRENT_DATE)
       ORDER BY ps.code`,
      [scope.buildingId, scope.unitId]
    )
    assignments = assignmentsRes.rows
  }

  const activeSessions = await listSessions(scope, { status: 'active' })

  return { vehicles, assignments, activeSessions }
}

export async function listBlacklist(scope: AuthScope): Promise<PlateBlacklistEntry[]> {
  if (scope.role !== 'building') throw new Error('Solo administración')
  const { rows } = await pool.query(
    `SELECT id, plate, COALESCE(reason, '') AS reason, created_at::text AS "createdAt"
     FROM parking_plate_blacklist WHERE building_id = $1 ORDER BY plate`,
    [scope.buildingId]
  )
  return rows
}

export async function addToBlacklist(
  scope: AuthScope,
  input: CreateBlacklistInput
): Promise<PlateBlacklistEntry> {
  if (scope.role !== 'building') throw new Error('Solo administración')
  const plate = normalizePlate(input.plate)
  const id = nextId('pblk')
  await pool.query(
    `INSERT INTO parking_plate_blacklist (id, building_id, plate, reason)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (building_id, plate) DO UPDATE SET reason = EXCLUDED.reason`,
    [id, scope.buildingId, plate, input.reason ?? '']
  )
  const list = await listBlacklist(scope)
  return list.find((e) => normalizePlate(e.plate) === plate)!
}

export async function removeFromBlacklist(scope: AuthScope, id: string): Promise<boolean> {
  if (scope.role !== 'building') throw new Error('Solo administración')
  const { rowCount } = await pool.query(
    `DELETE FROM parking_plate_blacklist WHERE id = $1 AND building_id = $2`,
    [id, scope.buildingId]
  )
  return (rowCount ?? 0) > 0
}

/** Llamado al hacer check-in de visita con vehículo */
export async function handleVisitParkingCheckIn(
  scope: AuthScope,
  visitId: string,
  vehiclePlate: string
): Promise<ParkingSession | null> {
  if (!vehiclePlate?.trim()) return null
  if (!isBuildingStaff(scope.role)) return null

  try {
    if (await hasActiveSession(scope.buildingId, vehiclePlate)) return null
    return await createSession(scope, {
      plate: vehiclePlate,
      visitId,
      sessionType: 'visitor',
      autoAssignVisitor: true,
    })
  } catch {
    return null
  }
}

/** Cierra sesión activa al checkout de visita */
export async function handleVisitParkingCheckOut(
  buildingId: string,
  visitId: string
): Promise<void> {
  const { rows } = await pool.query<{ id: string; spot_id: string | null }>(
    `SELECT id, spot_id FROM parking_sessions
     WHERE building_id = $1 AND visit_id = $2 AND status = 'active'`,
    [buildingId, visitId]
  )
  for (const row of rows) {
    await pool.query(
      `UPDATE parking_sessions SET status = 'completed', exit_at = NOW() WHERE id = $1`,
      [row.id]
    )
    if (row.spot_id) await setSpotStatus(row.spot_id, 'available')
  }
}

export function toParkingScope(auth: {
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
