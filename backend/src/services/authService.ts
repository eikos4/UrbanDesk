import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from '../config/db.js'
import { env } from '../config/env.js'
import type { AuthPayload, AuthUserResponse, UserRole } from '../types/auth.js'

interface DbUser {
  id: string
  email: string
  password_hash: string
  name: string
  role: UserRole
  building_id: string | null
  unit_id: string | null
  building_name: string | null
  unit_number: string | null
  active: boolean
}

async function loadUserByEmail(email: string): Promise<DbUser | null> {
  const { rows } = await pool.query<DbUser>(
    `SELECT u.id, u.email, u.password_hash, u.name, u.role, u.building_id, u.unit_id, u.active,
            b.name AS building_name, un.number AS unit_number
     FROM users u
     LEFT JOIN buildings b ON b.id = u.building_id
     LEFT JOIN units un ON un.id = u.unit_id
     WHERE LOWER(u.email) = LOWER($1)`,
    [email]
  )
  return rows[0] ?? null
}

function buildCommunity(user: DbUser): string | null {
  if (user.role === 'platform') return 'Plataforma global'
  if (!user.building_name) return null
  if (user.unit_number) return `${user.building_name} · Depto ${user.unit_number}`
  return user.building_name
}

export function toAuthUserResponse(user: DbUser): AuthUserResponse {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    buildingId: user.building_id,
    unitId: user.unit_id,
    community: buildCommunity(user),
  }
}

export function toAuthPayload(user: DbUser): AuthPayload {
  return {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    buildingId: user.building_id,
    unitId: user.unit_id,
    community: buildCommunity(user),
  }
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  })
}

export function verifyToken(token: string): AuthPayload {
  return jwt.verify(token, env.jwtSecret) as AuthPayload
}

export async function login(
  email: string,
  password: string,
  expectedRole: UserRole
): Promise<{ token: string; user: AuthUserResponse }> {
  const user = await loadUserByEmail(email.trim())
  if (!user || !user.active) {
    throw new Error('Credenciales incorrectas')
  }
  if (user.role !== expectedRole) {
    throw new Error('Este usuario no tiene acceso con el perfil seleccionado')
  }
  const valid = await bcrypt.compare(password, user.password_hash)
  if (!valid) {
    throw new Error('Credenciales incorrectas')
  }

  const payload = toAuthPayload(user)
  const token = signToken(payload)
  return { token, user: toAuthUserResponse(user) }
}

export async function getUserById(id: string): Promise<AuthUserResponse | null> {
  const { rows } = await pool.query<DbUser>(
    `SELECT u.id, u.email, u.password_hash, u.name, u.role, u.building_id, u.unit_id, u.active,
            b.name AS building_name, un.number AS unit_number
     FROM users u
     LEFT JOIN buildings b ON b.id = u.building_id
     LEFT JOIN units un ON un.id = u.unit_id
     WHERE u.id = $1`,
    [id]
  )
  const user = rows[0]
  if (!user || !user.active) return null
  return toAuthUserResponse(user)
}
