import bcrypt from 'bcryptjs'
import { pool } from '../config/db.js'
import type {
  CreateResidentInput,
  CreateUnitInput,
  ResidentsStats,
  UpdateResidentInput,
} from '../types/residents.js'

const residentSelect = `
  SELECT u.id, u.email, u.name,
         COALESCE(u.phone, '') AS phone,
         COALESCE(u.emergency_contact, '') AS "emergencyContact",
         COALESCE(u.vehicle_plate, '') AS "vehiclePlate",
         u.active, u.unit_id AS "unitId",
         un.number AS "unitNumber", un.floor AS "unitFloor",
         u.created_at::date::text AS "createdAt"
  FROM users u
  LEFT JOIN units un ON un.id = u.unit_id
`

function nextUnitId(): string {
  return `unit-${Date.now().toString(36)}`
}

export async function getResidentsStats(buildingId: string): Promise<ResidentsStats> {
  const { rows } = await pool.query<{
    total: string
    active: string
    inactive: string
    assigned: string
    units_total: string
  }>(
    `SELECT
       COUNT(*)::text AS total,
       COUNT(*) FILTER (WHERE active)::text AS active,
       COUNT(*) FILTER (WHERE NOT active)::text AS inactive,
       COUNT(*) FILTER (WHERE unit_id IS NOT NULL)::text AS assigned,
       (SELECT units_count::text FROM buildings WHERE id = $1) AS units_total
     FROM users WHERE building_id = $1 AND role = 'resident'`,
    [buildingId]
  )
  const r = rows[0]
  return {
    total: Number(r?.total ?? 0),
    active: Number(r?.active ?? 0),
    inactive: Number(r?.inactive ?? 0),
    unitsAssigned: Number(r?.assigned ?? 0),
    unitsTotal: Number(r?.units_total ?? 0),
  }
}

export async function listResidents(buildingId: string, search?: string) {
  let query = `${residentSelect} WHERE u.building_id = $1 AND u.role = 'resident'`
  const params: unknown[] = [buildingId]

  if (search?.trim()) {
    params.push(`%${search.trim().toLowerCase()}%`)
    query += ` AND (
      LOWER(u.name) LIKE $2 OR LOWER(u.email) LIKE $2 OR
      LOWER(COALESCE(un.number, '')) LIKE $2
    )`
  }
  query += ` ORDER BY un.number NULLS LAST, u.name`

  const { rows } = await pool.query(query, params)
  return rows
}

export async function getResidentById(buildingId: string, id: string) {
  const { rows } = await pool.query(
    `${residentSelect} WHERE u.building_id = $1 AND u.id = $2 AND u.role = 'resident'`,
    [buildingId, id]
  )
  return rows[0] ?? null
}

export async function createResident(buildingId: string, input: CreateResidentInput) {
  const dup = await pool.query(`SELECT id FROM users WHERE LOWER(email) = LOWER($1)`, [
    input.email,
  ])
  if (dup.rowCount && dup.rowCount > 0) {
    throw new Error('Ya existe un usuario con ese correo')
  }

  if (input.unitId) {
    const unit = await pool.query(
      `SELECT id FROM units WHERE id = $1 AND building_id = $2`,
      [input.unitId, buildingId]
    )
    if (!unit.rowCount) throw new Error('Unidad no válida para este edificio')
  }

  const password = input.password?.trim() || 'demo123'
  const hash = await bcrypt.hash(password, 10)

  const { rows } = await pool.query(
    `INSERT INTO users (email, password_hash, name, role, building_id, unit_id, phone, emergency_contact, vehicle_plate)
     VALUES ($1, $2, $3, 'resident', $4, $5, $6, $7, $8)
     RETURNING id`,
    [
      input.email.toLowerCase().trim(),
      hash,
      input.name.trim(),
      buildingId,
      input.unitId ?? null,
      input.phone?.trim() ?? '',
      input.emergencyContact?.trim() ?? '',
      input.vehiclePlate?.trim() ?? '',
    ]
  )

  return getResidentById(buildingId, rows[0].id)
}

export async function updateResident(
  buildingId: string,
  id: string,
  input: UpdateResidentInput
) {
  const existing = await getResidentById(buildingId, id)
  if (!existing) return null

  if (input.email && input.email.toLowerCase() !== existing.email) {
    const dup = await pool.query(
      `SELECT id FROM users WHERE LOWER(email) = LOWER($1) AND id != $2`,
      [input.email, id]
    )
    if (dup.rowCount && dup.rowCount > 0) throw new Error('Correo ya en uso')
  }

  if (input.unitId) {
    const unit = await pool.query(
      `SELECT id FROM units WHERE id = $1 AND building_id = $2`,
      [input.unitId, buildingId]
    )
    if (!unit.rowCount) throw new Error('Unidad no válida')
  }

  if (input.password) {
    const hash = await bcrypt.hash(input.password, 10)
    await pool.query(`UPDATE users SET password_hash = $2 WHERE id = $1`, [id, hash])
  }

  const name = input.name?.trim() ?? existing.name
  const email = input.email?.toLowerCase().trim() ?? existing.email
  const phone = input.phone !== undefined ? input.phone.trim() : existing.phone
  const emergencyContact =
    input.emergencyContact !== undefined
      ? input.emergencyContact.trim()
      : existing.emergencyContact
  const vehiclePlate =
    input.vehiclePlate !== undefined ? input.vehiclePlate.trim() : existing.vehiclePlate
  const unitId = input.unitId !== undefined ? input.unitId : existing.unitId
  const active = input.active !== undefined ? input.active : existing.active

  await pool.query(
    `UPDATE users SET name = $3, email = $4, phone = $5, emergency_contact = $6,
       vehicle_plate = $7, unit_id = $8, active = $9
     WHERE id = $1 AND building_id = $2 AND role = 'resident'`,
    [id, buildingId, name, email, phone, emergencyContact, vehiclePlate, unitId, active]
  )

  return getResidentById(buildingId, id)
}

export async function deleteResident(buildingId: string, id: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    `DELETE FROM users WHERE id = $1 AND building_id = $2 AND role = 'resident'`,
    [id, buildingId]
  )
  return (rowCount ?? 0) > 0
}

export async function listUnits(buildingId: string) {
  const { rows } = await pool.query(
    `SELECT u.id, u.building_id AS "buildingId", u.number, u.floor,
            (SELECT COUNT(*)::int FROM users r WHERE r.unit_id = u.id AND r.role = 'resident' AND r.active) AS "residentCount"
     FROM units u
     WHERE u.building_id = $1
     ORDER BY u.number`,
    [buildingId]
  )
  return rows
}

export async function createUnit(buildingId: string, input: CreateUnitInput) {
  const id = nextUnitId()
  try {
    await pool.query(
      `INSERT INTO units (id, building_id, number, floor) VALUES ($1, $2, $3, $4)`,
      [id, buildingId, input.number.trim(), input.floor ?? null]
    )
  } catch {
    throw new Error('Ya existe una unidad con ese número')
  }
  const { rows } = await pool.query(
    `SELECT u.id, u.building_id AS "buildingId", u.number, u.floor,
            0 AS "residentCount"
     FROM units u WHERE u.id = $1`,
    [id]
  )
  return rows[0]
}

export async function deleteUnit(buildingId: string, unitId: string): Promise<boolean> {
  const inUse = await pool.query(
    `SELECT id FROM users WHERE unit_id = $1 LIMIT 1`,
    [unitId]
  )
  if (inUse.rowCount && inUse.rowCount > 0) {
    throw new Error('No se puede eliminar: hay residentes asignados')
  }
  const { rowCount } = await pool.query(
    `DELETE FROM units WHERE id = $1 AND building_id = $2`,
    [unitId, buildingId]
  )
  return (rowCount ?? 0) > 0
}
