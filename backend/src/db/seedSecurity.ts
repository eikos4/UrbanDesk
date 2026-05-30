import type { Pool } from 'pg'

export async function seedSecurity(pool: Pool): Promise<void> {
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM visit_requests WHERE building_id = 'bld-001'`
  )
  if (Number(rows[0]?.count) > 0) return

  console.log('[db] Seed seguridad (bld-001)...')

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  tomorrow.setHours(18, 0, 0, 0)

  await pool.query(
    `INSERT INTO visit_requests (id, building_id, host_resident_id, unit_id, visitor_name, document_id, vehicle_plate, expected_at, status, notes)
     SELECT 'vis-demo-1', 'bld-001', u.id, u.unit_id, 'Pedro Soto', '12.345.678-9', 'ABCD12', $1, 'expected', 'Visita familiar'
     FROM users u WHERE u.email = 'residente@domo.cl'`,
    [tomorrow]
  )

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  yesterday.setHours(10, 0, 0, 0)
  const yEnd = new Date(yesterday)
  yEnd.setHours(12, 0, 0, 0)

  await pool.query(
    `INSERT INTO visit_requests (id, building_id, host_resident_id, unit_id, visitor_name, document_id, expected_at, status, checked_in_at, checked_out_at)
     SELECT 'vis-demo-2', 'bld-001', u.id, u.unit_id, 'Delivery Rappi', '', $1, 'checked_out', $1, $2
     FROM users u WHERE u.email = 'vecino1@domo.cl'`,
    [yesterday, yEnd]
  )

  await pool.query(
    `INSERT INTO access_passes (id, building_id, resident_id, unit_id, label, pass_type, code, valid_until, active)
     SELECT 'pass-maria', 'bld-001', u.id, u.unit_id, 'Acceso app María', 'qr', 'QR-402-MARIA', (CURRENT_DATE + INTERVAL '1 year')::date, TRUE
     FROM users u WHERE u.email = 'residente@domo.cl'`
  )

  await pool.query(
    `INSERT INTO access_passes (id, building_id, resident_id, unit_id, label, pass_type, code, valid_until, active)
     SELECT 'pass-carlos', 'bld-001', u.id, u.unit_id, 'Tarjeta RFID Carlos', 'rfid', 'RFID-201-CP', (CURRENT_DATE + INTERVAL '6 months')::date, TRUE
     FROM users u WHERE u.email = 'vecino1@domo.cl'`
  )

  await pool.query(
    `INSERT INTO security_logs (id, building_id, event_type, message, actor_name, visit_id) VALUES
     ('log-1', 'bld-001', 'visit', 'Visita registrada: Pedro Soto → Depto 402', 'María González', 'vis-demo-1'),
     ('log-2', 'bld-001', 'access', 'Ingreso validado — Delivery Rappi', 'Portería', 'vis-demo-2'),
     ('log-3', 'bld-001', 'incident', 'Ronda nocturna completada sin novedades', 'Guardia turno A', NULL)`
  )

  console.log('[db] Seed seguridad listo')
}
