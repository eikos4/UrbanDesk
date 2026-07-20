import bcrypt from 'bcryptjs'
import { PLAN_CONFIG, MODULE_CATALOG } from '../config/plans.js'
import { pool } from '../config/db.js'
import { getBuildingDashboardStats } from './dashboardService.js'
import { countOpenTickets } from './maintenanceService.js'
import type {
  BuildingInput,
  BuildingPlan,
  CreateBuildingInput,
  CreatePlatformUserInput,
} from '../types/platform.js'

const buildingSelect = `
  SELECT b.id, b.name, b.address, b.city, b.units_count AS units,
         (SELECT COUNT(*)::int FROM users u WHERE u.building_id = b.id AND u.role = 'resident' AND u.active) AS residents,
         b.plan, b.status, b.admin_email AS "adminEmail",
         b.created_at::date::text AS "createdAt",
         COALESCE(
           (SELECT json_agg(bm.module_id ORDER BY bm.module_id)
            FROM building_modules bm WHERE bm.building_id = b.id AND bm.enabled),
           '[]'::json
         ) AS modules
  FROM buildings b
`

function mapBuilding(row: Record<string, unknown>) {
  return {
    ...row,
    modules: Array.isArray(row.modules) ? row.modules : [],
  }
}

function nextBuildingId(): string {
  return `bld-${Date.now().toString(36)}`
}

async function setBuildingModules(buildingId: string, moduleIds: string[]): Promise<void> {
  await pool.query(`DELETE FROM building_modules WHERE building_id = $1`, [buildingId])
  for (const moduleId of moduleIds) {
    await pool.query(
      `INSERT INTO building_modules (building_id, module_id, enabled) VALUES ($1, $2, true)`,
      [buildingId, moduleId]
    )
  }
}

export async function getPlatformStats() {
  const [buildings, residents, units, revenue] = await Promise.all([
    pool.query<{ total: string; active: string; trial: string }>(
      `SELECT COUNT(*)::text AS total,
              COUNT(*) FILTER (WHERE status = 'active')::text AS active,
              COUNT(*) FILTER (WHERE status = 'trial')::text AS trial
       FROM buildings`
    ),
    pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM users WHERE role = 'resident' AND active = true`
    ),
    pool.query<{ count: string }>(
      `SELECT COALESCE(SUM(units_count), 0)::text AS count FROM buildings WHERE status != 'suspended'`
    ),
    pool.query<{ sum: string }>(
      `SELECT COALESCE(SUM(
         CASE plan
           WHEN 'smart' THEN 49990
           WHEN 'enterprise' THEN 149990
           ELSE 0
         END
       ), 0)::text AS sum
       FROM buildings WHERE status = 'active'`
    ),
  ])

  return {
    totalBuildings: Number(buildings.rows[0]?.total ?? 0),
    activeBuildings: Number(buildings.rows[0]?.active ?? 0),
    trialBuildings: Number(buildings.rows[0]?.trial ?? 0),
    totalResidents: Number(residents.rows[0]?.count ?? 0),
    totalUnits: Number(units.rows[0]?.count ?? 0),
    openTickets: 18,
    criticalAlerts: 3,
    monthlyRevenue: Number(revenue.rows[0]?.sum ?? 0),
    marketplaceTransactions: 342,
  }
}

export async function getPlatformBuildings() {
  const { rows } = await pool.query(`${buildingSelect} ORDER BY b.name`)
  return rows.map(mapBuilding)
}

export async function getPlatformBuildingById(id: string) {
  const { rows } = await pool.query(`${buildingSelect} WHERE b.id = $1`, [id])
  const row = rows[0]
  if (!row) return null
  return mapBuilding(row)
}

export async function getPlatformBuildingMetrics(id: string) {
  const building = await getPlatformBuildingById(id)
  if (!building) return null

  const [dashboard, openTickets, visitsToday, pendingCharges, openComplaints] = await Promise.all([
    getBuildingDashboardStats(id),
    countOpenTickets(id).catch(() => 0),
    pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM visit_requests
       WHERE building_id = $1 AND expected_at::date = CURRENT_DATE`,
      [id]
    ),
    pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM expense_charges ec
       JOIN expense_periods ep ON ep.id = ec.period_id
       WHERE ep.building_id = $1 AND ec.status IN ('pending', 'overdue')`,
      [id]
    ),
    pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM maintenance_tickets
       WHERE building_id = $1 AND ticket_kind = 'complaint'
         AND status NOT IN ('resolved', 'closed', 'cancelled')`,
      [id]
    ),
  ])

  return {
    building,
    residents: dashboard.residents,
    units: dashboard.units,
    openTickets,
    visitsToday: Number(visitsToday.rows[0]?.count ?? 0),
    pendingCharges: Number(pendingCharges.rows[0]?.count ?? 0),
    openComplaints: Number(openComplaints.rows[0]?.count ?? 0),
    marketplaceItems: dashboard.marketplaceItems,
    automationDevices: dashboard.automationDevices,
  }
}

export async function createPlatformBuilding(input: CreateBuildingInput) {
  const id = nextBuildingId()
  const modules =
    input.modules.length > 0 ? input.modules : PLAN_CONFIG[input.plan].defaultModules

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    await client.query(
      `INSERT INTO buildings (id, name, address, city, units_count, plan, status, admin_email)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        id,
        input.name,
        input.address,
        input.city,
        input.units,
        input.plan,
        input.status,
        input.adminEmail,
      ]
    )

    for (const moduleId of modules) {
      await client.query(
        `INSERT INTO building_modules (building_id, module_id, enabled) VALUES ($1, $2, true)`,
        [id, moduleId]
      )
    }

    if (input.adminEmail && input.adminName && input.adminPassword) {
      const hash = await bcrypt.hash(input.adminPassword, 10)
      await client.query(
        `INSERT INTO users (email, password_hash, name, role, building_id)
         VALUES ($1, $2, $3, 'building', $4)
         ON CONFLICT (email) DO UPDATE SET
           password_hash = EXCLUDED.password_hash,
           name = EXCLUDED.name,
           role = 'building',
           building_id = EXCLUDED.building_id,
           active = true`,
        [input.adminEmail.toLowerCase(), hash, input.adminName, id]
      )
    }

    await client.query('COMMIT')
  } catch (e) {
    await client.query('ROLLBACK')
    throw e
  } finally {
    client.release()
  }

  return getPlatformBuildingById(id)
}

export async function updatePlatformBuilding(id: string, input: BuildingInput) {
  const existing = await getPlatformBuildingById(id)
  if (!existing) return null

  await pool.query(
    `UPDATE buildings SET
       name = $2, address = $3, city = $4, units_count = $5,
       plan = $6, status = $7, admin_email = $8
     WHERE id = $1`,
    [
      id,
      input.name,
      input.address,
      input.city,
      input.units,
      input.plan,
      input.status,
      input.adminEmail,
    ]
  )

  await setBuildingModules(id, input.modules)
  return getPlatformBuildingById(id)
}

export async function deletePlatformBuilding(id: string): Promise<boolean> {
  const { rowCount } = await pool.query(`DELETE FROM buildings WHERE id = $1`, [id])
  return (rowCount ?? 0) > 0
}

export async function getPlatformUsers() {
  const { rows } = await pool.query(
    `SELECT u.id, u.email, u.name, u.role, u.active, u.building_id AS "buildingId",
            b.name AS "buildingName", u.created_at::date::text AS "createdAt"
     FROM users u
     LEFT JOIN buildings b ON b.id = u.building_id
     WHERE u.role IN ('platform', 'building')
     ORDER BY u.role DESC, b.name NULLS LAST, u.name`
  )
  return rows
}

export async function createPlatformUser(input: CreatePlatformUserInput) {
  const existing = await pool.query(`SELECT id FROM users WHERE LOWER(email) = LOWER($1)`, [
    input.email,
  ])
  if (existing.rowCount && existing.rowCount > 0) {
    throw new Error('Ya existe un usuario con ese correo')
  }

  const building = await getPlatformBuildingById(input.buildingId)
  if (!building) throw new Error('Edificio no encontrado')

  const hash = await bcrypt.hash(input.password, 10)
  const { rows } = await pool.query(
    `INSERT INTO users (email, password_hash, name, role, building_id)
     VALUES ($1, $2, $3, 'building', $4)
     RETURNING id, email, name, role, active, building_id AS "buildingId",
               (SELECT name FROM buildings WHERE id = $4) AS "buildingName",
               created_at::date::text AS "createdAt"`,
    [input.email.toLowerCase(), hash, input.name, input.buildingId]
  )
  return rows[0]
}

export async function updatePlatformUser(
  id: string,
  patch: { active?: boolean; password?: string; name?: string }
) {
  if (patch.password) {
    const hash = await bcrypt.hash(patch.password, 10)
    await pool.query(`UPDATE users SET password_hash = $2 WHERE id = $1`, [id, hash])
  }
  if (patch.name !== undefined) {
    await pool.query(`UPDATE users SET name = $2 WHERE id = $1`, [id, patch.name])
  }
  if (patch.active !== undefined) {
    await pool.query(`UPDATE users SET active = $2 WHERE id = $1`, [id, patch.active])
  }

  const { rows } = await pool.query(
    `SELECT u.id, u.email, u.name, u.role, u.active, u.building_id AS "buildingId",
            b.name AS "buildingName", u.created_at::date::text AS "createdAt"
     FROM users u
     LEFT JOIN buildings b ON b.id = u.building_id
     WHERE u.id = $1`,
    [id]
  )
  return rows[0] ?? null
}

export async function getPlatformPlans() {
  return {
    modules: MODULE_CATALOG,
    plans: Object.entries(PLAN_CONFIG).map(([id, p]) => ({
      id: id as BuildingPlan,
      ...p,
    })),
  }
}

export async function getPlatformActivity() {
  const { rows: recent } = await pool.query(
    `SELECT id, name, status, created_at FROM buildings ORDER BY created_at DESC LIMIT 5`
  )
  const items = recent.map((b, i) => ({
    id: `b-${i}`,
    type: 'building' as const,
    message: `${b.name} — ${b.status}`,
    time: new Date(b.created_at).toLocaleDateString('es-CL'),
  }))
  if (items.length === 0) {
    return [{ id: '0', type: 'building' as const, message: 'Sin actividad reciente', time: '—' }]
  }
  return items
}
