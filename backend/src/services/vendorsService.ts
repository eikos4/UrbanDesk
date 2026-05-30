import { pool } from '../config/db.js'
import type { AuthScope } from '../types/security.js'
import type {
  CreateVendorInput,
  UpdateVendorInput,
  Vendor,
  VendorCategory,
  VendorStats,
} from '../types/maintenance.js'
import { isBuildingStaff } from '../utils/roles.js'

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}`
}

const vendorSelect = `
  SELECT v.id, v.name, v.category::text AS category,
         COALESCE(v.contact_name, '') AS "contactName",
         COALESCE(v.phone, '') AS phone,
         COALESCE(v.email, '') AS email,
         COALESCE(v.notes, '') AS notes,
         v.active,
         (SELECT COUNT(*)::int FROM maintenance_tickets t
          WHERE t.vendor_id = v.id AND t.status IN ('open', 'in_progress', 'waiting_vendor')) AS "openTicketsCount",
         v.created_at::text AS "createdAt"
  FROM vendors v
`

export async function listVendors(
  scope: AuthScope,
  opts?: { category?: string; activeOnly?: boolean }
): Promise<Vendor[]> {
  let query = `${vendorSelect} WHERE v.building_id = $1`
  const params: unknown[] = [scope.buildingId]

  if (opts?.category) {
    params.push(opts.category)
    query += ` AND v.category = $${params.length}::vendor_category`
  }
  if (opts?.activeOnly !== false) {
    query += ` AND v.active = TRUE`
  }
  query += ` ORDER BY v.name`

  const { rows } = await pool.query(query, params)
  return rows
}

export async function getVendor(scope: AuthScope, id: string): Promise<Vendor | null> {
  const { rows } = await pool.query(`${vendorSelect} WHERE v.id = $1 AND v.building_id = $2`, [
    id,
    scope.buildingId,
  ])
  return rows[0] ?? null
}

export async function getVendorStats(scope: AuthScope): Promise<VendorStats> {
  const { rows: totalRows } = await pool.query<{ total: string; active: string }>(
    `SELECT COUNT(*)::text AS total,
            COUNT(*) FILTER (WHERE active)::text AS active
     FROM vendors WHERE building_id = $1`,
    [scope.buildingId]
  )

  const { rows: byCat } = await pool.query<{ category: VendorCategory; count: string }>(
    `SELECT category::text AS category, COUNT(*)::text AS count
     FROM vendors WHERE building_id = $1 AND active = TRUE
     GROUP BY category ORDER BY count DESC`,
    [scope.buildingId]
  )

  return {
    total: Number(totalRows[0]?.total ?? 0),
    active: Number(totalRows[0]?.active ?? 0),
    byCategory: byCat.map((r) => ({ category: r.category, count: Number(r.count) })),
  }
}

export async function createVendor(scope: AuthScope, input: CreateVendorInput): Promise<Vendor> {
  if (scope.role !== 'building') throw new Error('Solo administración puede crear proveedores')

  const id = nextId('vnd')
  await pool.query(
    `INSERT INTO vendors (id, building_id, name, category, contact_name, phone, email, notes, active)
     VALUES ($1, $2, $3, $4::vendor_category, $5, $6, $7, $8, $9)`,
    [
      id,
      scope.buildingId,
      input.name,
      input.category,
      input.contactName ?? '',
      input.phone ?? '',
      input.email ?? '',
      input.notes ?? '',
      input.active ?? true,
    ]
  )

  return (await getVendor(scope, id))!
}

export async function updateVendor(
  scope: AuthScope,
  id: string,
  input: UpdateVendorInput
): Promise<Vendor | null> {
  if (scope.role !== 'building') throw new Error('Solo administración puede modificar proveedores')

  const fields: string[] = []
  const params: unknown[] = [id, scope.buildingId]

  if (input.name) {
    params.push(input.name)
    fields.push(`name = $${params.length}`)
  }
  if (input.category) {
    params.push(input.category)
    fields.push(`category = $${params.length}::vendor_category`)
  }
  if (input.contactName !== undefined) {
    params.push(input.contactName)
    fields.push(`contact_name = $${params.length}`)
  }
  if (input.phone !== undefined) {
    params.push(input.phone)
    fields.push(`phone = $${params.length}`)
  }
  if (input.email !== undefined) {
    params.push(input.email)
    fields.push(`email = $${params.length}`)
  }
  if (input.notes !== undefined) {
    params.push(input.notes)
    fields.push(`notes = $${params.length}`)
  }
  if (input.active !== undefined) {
    params.push(input.active)
    fields.push(`active = $${params.length}`)
  }

  if (fields.length === 0) return getVendor(scope, id)

  const { rowCount } = await pool.query(
    `UPDATE vendors SET ${fields.join(', ')} WHERE id = $1 AND building_id = $2`,
    params
  )
  if (!rowCount) return null
  return getVendor(scope, id)
}

export async function deleteVendor(scope: AuthScope, id: string): Promise<boolean> {
  if (scope.role !== 'building') throw new Error('Solo administración puede eliminar proveedores')

  const linked = await pool.query(
    `SELECT 1 FROM maintenance_tickets WHERE vendor_id = $1 AND status NOT IN ('closed', 'cancelled', 'resolved')`,
    [id]
  )
  if (linked.rowCount) {
    throw new Error('Proveedor con tickets activos — desactívelo en lugar de eliminar')
  }

  const { rowCount } = await pool.query(`DELETE FROM vendors WHERE id = $1 AND building_id = $2`, [
    id,
    scope.buildingId,
  ])
  return (rowCount ?? 0) > 0
}

/** Residentes y recepción pueden listar proveedores activos (contacto) */
export async function listVendorsForBuilding(scope: AuthScope): Promise<Vendor[]> {
  return listVendors(scope, { activeOnly: true })
}

export function canManageVendors(role: string): boolean {
  return role === 'building'
}

export function canViewVendors(role: string): boolean {
  return isBuildingStaff(role as AuthScope['role']) || role === 'resident'
}
