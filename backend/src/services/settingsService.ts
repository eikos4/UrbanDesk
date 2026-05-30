import bcrypt from 'bcryptjs'
import { pool } from '../config/db.js'
import { MODULE_CATALOG } from '../config/plans.js'
import type { UserRole } from '../types/auth.js'
import {
  DEFAULT_PREFERENCES,
  type SettingsBuildingInfo,
  type SettingsProfile,
  type UpdateBuildingSettingsInput,
  type UpdatePasswordInput,
  type UpdatePreferencesInput,
  type UpdateProfileInput,
  type UserPreferences,
} from '../types/settings.js'

function parsePreferences(raw: unknown): UserPreferences {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Partial<UserPreferences>
  return {
    notifyParcels: p.notifyParcels ?? DEFAULT_PREFERENCES.notifyParcels,
    notifyVisits: p.notifyVisits ?? DEFAULT_PREFERENCES.notifyVisits,
    notifyCommunity: p.notifyCommunity ?? DEFAULT_PREFERENCES.notifyCommunity,
    notifyPolls: p.notifyPolls ?? DEFAULT_PREFERENCES.notifyPolls,
    emailDigest: p.emailDigest ?? DEFAULT_PREFERENCES.emailDigest,
    language: p.language === 'en' ? 'en' : 'es',
  }
}

async function loadBuildingInfo(buildingId: string): Promise<SettingsBuildingInfo | null> {
  const { rows } = await pool.query<{
    id: string
    name: string
    address: string
    city: string
    plan: string
    status: string
    units_count: number
    admin_email: string
    residents: string
    modules: string[] | null
  }>(
    `SELECT b.id, b.name, b.address, b.city, b.plan::text, b.status::text,
            b.units_count, b.admin_email,
            (SELECT COUNT(*)::text FROM users u
             WHERE u.building_id = b.id AND u.role = 'resident' AND u.active) AS residents,
            COALESCE(
              (SELECT json_agg(bm.module_id ORDER BY bm.module_id)
               FROM building_modules bm WHERE bm.building_id = b.id AND bm.enabled),
              '[]'::json
            ) AS modules
     FROM buildings b WHERE b.id = $1`,
    [buildingId]
  )
  const b = rows[0]
  if (!b) return null
  return {
    id: b.id,
    name: b.name,
    address: b.address,
    city: b.city,
    plan: b.plan,
    status: b.status,
    unitsCount: b.units_count,
    residentsCount: Number(b.residents),
    modules: Array.isArray(b.modules) ? b.modules : [],
    adminEmail: b.admin_email,
  }
}

export async function getSettingsProfile(userId: string): Promise<SettingsProfile | null> {
  const { rows } = await pool.query<{
    id: string
    email: string
    name: string
    role: UserRole
    phone: string
    emergency_contact: string
    vehicle_plate: string
    building_id: string | null
    unit_id: string | null
    preferences: unknown
    building_name: string | null
    unit_number: string | null
    unit_floor: number | null
  }>(
    `SELECT u.id, u.email, u.name, u.role::text AS role,
            COALESCE(u.phone, '') AS phone,
            COALESCE(u.emergency_contact, '') AS emergency_contact,
            COALESCE(u.vehicle_plate, '') AS vehicle_plate,
            u.building_id, u.unit_id, u.preferences,
            b.name AS building_name, un.number AS unit_number, un.floor AS unit_floor
     FROM users u
     LEFT JOIN buildings b ON b.id = u.building_id
     LEFT JOIN units un ON un.id = u.unit_id
     WHERE u.id = $1`,
    [userId]
  )
  const u = rows[0]
  if (!u) return null

  let building: SettingsBuildingInfo | null = null
  if (u.building_id) {
    building = await loadBuildingInfo(u.building_id)
  }

  let community: string | null = null
  if (u.role === 'platform') community = 'Plataforma global'
  else if (building) {
    community = u.unit_number ? `${building.name} · Depto ${u.unit_number}` : building.name
  }

  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    phone: u.phone,
    emergencyContact: u.emergency_contact,
    vehiclePlate: u.vehicle_plate,
    community,
    buildingId: u.building_id,
    unitId: u.unit_id,
    building,
    unit: u.unit_number
      ? { number: u.unit_number, floor: u.unit_floor }
      : null,
    preferences: parsePreferences(u.preferences),
  }
}

export async function updateProfile(userId: string, input: UpdateProfileInput): Promise<SettingsProfile | null> {
  const fields: string[] = []
  const params: unknown[] = [userId]

  if (input.name?.trim()) {
    params.push(input.name.trim())
    fields.push(`name = $${params.length}`)
  }
  if (input.phone !== undefined) {
    params.push(input.phone.trim())
    fields.push(`phone = $${params.length}`)
  }
  if (input.emergencyContact !== undefined) {
    params.push(input.emergencyContact.trim())
    fields.push(`emergency_contact = $${params.length}`)
  }
  if (input.vehiclePlate !== undefined) {
    params.push(input.vehiclePlate.trim())
    fields.push(`vehicle_plate = $${params.length}`)
  }

  if (fields.length === 0) return getSettingsProfile(userId)

  await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = $1`, params)
  return getSettingsProfile(userId)
}

export async function updatePreferences(
  userId: string,
  input: UpdatePreferencesInput
): Promise<UserPreferences> {
  const current = await getSettingsProfile(userId)
  const merged: UserPreferences = {
    ...DEFAULT_PREFERENCES,
    ...current?.preferences,
    ...input,
  }

  await pool.query(`UPDATE users SET preferences = $2::jsonb WHERE id = $1`, [
    userId,
    JSON.stringify(merged),
  ])
  return merged
}

export async function updatePassword(userId: string, input: UpdatePasswordInput): Promise<void> {
  const { rows } = await pool.query<{ password_hash: string }>(
    `SELECT password_hash FROM users WHERE id = $1`,
    [userId]
  )
  const row = rows[0]
  if (!row) throw new Error('Usuario no encontrado')

  const valid = await bcrypt.compare(input.currentPassword, row.password_hash)
  if (!valid) throw new Error('Contraseña actual incorrecta')

  if (input.newPassword.length < 6) {
    throw new Error('La nueva contraseña debe tener al menos 6 caracteres')
  }

  const hash = await bcrypt.hash(input.newPassword, 10)
  await pool.query(`UPDATE users SET password_hash = $2 WHERE id = $1`, [userId, hash])
}

export async function updateBuildingSettings(
  userId: string,
  buildingId: string,
  input: UpdateBuildingSettingsInput
): Promise<SettingsBuildingInfo | null> {
  const admin = await pool.query(
    `SELECT id FROM users WHERE id = $1 AND building_id = $2 AND role = 'building'`,
    [userId, buildingId]
  )
  if (!admin.rowCount) throw new Error('Solo el administrador del edificio puede editar estos datos')

  const fields: string[] = []
  const params: unknown[] = [buildingId]

  if (input.name?.trim()) {
    params.push(input.name.trim())
    fields.push(`name = $${params.length}`)
  }
  if (input.address !== undefined) {
    params.push(input.address.trim())
    fields.push(`address = $${params.length}`)
  }
  if (input.city?.trim()) {
    params.push(input.city.trim())
    fields.push(`city = $${params.length}`)
  }

  if (fields.length > 0) {
    await pool.query(`UPDATE buildings SET ${fields.join(', ')} WHERE id = $1`, params)
  }

  return loadBuildingInfo(buildingId)
}

export function getModuleCatalog() {
  return MODULE_CATALOG.map((m) => ({ id: m.id, name: m.name, description: m.description }))
}
