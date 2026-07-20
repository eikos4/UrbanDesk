import bcrypt from 'bcryptjs'
import type { Pool } from 'pg'

const DEMO_PASSWORD = 'demo123'

const buildings = [
  {
    id: 'bld-001',
    name: 'Torre Norte',
    address: 'Av. Providencia 1200',
    city: 'Santiago',
    units_count: 120,
    plan: 'smart',
    status: 'active',
    admin_email: 'admin@edificio.cl',
    modules: [
      'residents',
      'administration',
      'security',
      'parking',
      'maintenance',
      'vendors',
      'complaints',
      'marketplace',
      'community',
    ],
  },
  {
    id: 'bld-002',
    name: 'Edificio Smart Aqua',
    address: 'Los Militares 456',
    city: 'Santiago',
    units_count: 64,
    plan: 'smart',
    status: 'active',
    admin_email: 'admin@aqua.cl',
    modules: ['residents', 'administration', 'marketplace', 'automation'],
  },
  {
    id: 'bld-003',
    name: 'Condominio Parque Central',
    address: 'Marcoleta 89',
    city: 'Santiago',
    units_count: 200,
    plan: 'enterprise',
    status: 'active',
    admin_email: 'admin@parquecentral.cl',
    modules: [
      'residents',
      'administration',
      'security',
      'parking',
      'maintenance',
      'vendors',
      'marketplace',
      'automation',
      'community',
    ],
  },
]

export async function runSeed(pool: Pool): Promise<void> {
  const { rows } = await pool.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM users')
  if (Number(rows[0]?.count) > 0) {
    console.log('[db] Seed omitido: ya existen usuarios')
    return
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10)
  console.log('[db] Ejecutando seed inicial...')

  for (const b of buildings) {
    await pool.query(
      `INSERT INTO buildings (id, name, address, city, units_count, plan, status, admin_email)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [b.id, b.name, b.address, b.city, b.units_count, b.plan, b.status, b.admin_email]
    )
    for (const mod of b.modules) {
      await pool.query(
        `INSERT INTO building_modules (building_id, module_id) VALUES ($1, $2)`,
        [b.id, mod]
      )
    }
  }

  await pool.query(
    `INSERT INTO units (id, building_id, number, floor) VALUES
     ('unit-402', 'bld-001', '402', 4),
     ('unit-201', 'bld-001', '201', 2)`
  )

  await pool.query(
    `INSERT INTO users (email, password_hash, name, role, building_id, unit_id) VALUES
     ($1, $2, 'Admin DomoDesk', 'platform', NULL, NULL)`,
    ['super@URBANDESK.cl', passwordHash]
  )

  await pool.query(
    `INSERT INTO users (email, password_hash, name, role, building_id) VALUES
     ($1, $2, 'Administración Torre Norte', 'building', 'bld-001')`,
    ['admin@edificio.cl', passwordHash]
  )

  await pool.query(
    `INSERT INTO users (email, password_hash, name, role, building_id) VALUES
     ($1, $2, 'Alex Morgan', 'reception', 'bld-001')`,
    ['recepcion@edificio.cl', passwordHash]
  )

  await pool.query(
    `INSERT INTO users (email, password_hash, name, role, building_id, unit_id) VALUES
     ($1, $2, 'María González', 'resident', 'bld-001', 'unit-402')`,
    ['residente@domo.cl', passwordHash]
  )

  // Residentes extra para métricas del dashboard
  const extraResidents = [
    ['vecino1@domo.cl', 'Carlos Pérez', 'unit-201'],
    ['vecino2@domo.cl', 'Ana Ruiz', 'unit-201'],
  ]
  for (const [email, name, unitId] of extraResidents) {
    await pool.query(
      `INSERT INTO users (email, password_hash, name, role, building_id, unit_id) VALUES
       ($1, $2, $3, 'resident', 'bld-001', $4)`,
      [email, passwordHash, name, unitId]
    )
  }

  console.log('[db] Seed completado')
  console.log('  super@URBANDESK.cl / demo123 (platform)')
  console.log('  admin@edificio.cl / demo123 (building)')
  console.log('  recepcion@edificio.cl / demo123 (reception)')
  console.log('  residente@domo.cl / demo123 (resident)')
}
