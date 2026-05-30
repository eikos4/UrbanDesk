import type { Pool } from 'pg'

/** Datos demo de administración para Torre Norte (solo si tablas vacías). */
export async function seedAdministration(pool: Pool): Promise<void> {
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM amenities WHERE building_id = 'bld-001'`
  )
  if (Number(rows[0]?.count) > 0) return

  console.log('[db] Seed administración (bld-001)...')

  await pool.query(
    `INSERT INTO amenities (id, building_id, name, kind) VALUES
     ('am-quincho', 'bld-001', 'Quincho', 'quincho'),
     ('am-sala', 'bld-001', 'Sala multiuso', 'sala'),
     ('am-est', 'bld-001', 'Estacionamiento visitas', 'parking')`
  )

  const periodId = 'exp-2026-05'
  await pool.query(
    `INSERT INTO expense_periods (id, building_id, label, period_month, due_date, amount_per_unit, notes)
     VALUES ($1, 'bld-001', 'Gasto común Mayo 2026', '2026-05-01', '2026-05-15', 85000, 'Incluye agua, gas y mantención ascensores')`,
    [periodId]
  )

  const units = await pool.query<{ id: string }>(
    `SELECT id FROM units WHERE building_id = 'bld-001'`
  )
  for (const u of units.rows) {
    const chargeId = `chg-${periodId}-${u.id}`
    const paid = false
    await pool.query(
      `INSERT INTO expense_charges (id, period_id, unit_id, amount, status, paid_at)
       VALUES ($1, $2, $3, 85000, $4, $5)`,
      [chargeId, periodId, u.id, paid ? 'paid' : 'pending', paid ? new Date() : null]
    )
  }

  const nextWeek = new Date()
  nextWeek.setDate(nextWeek.getDate() + 7)
  const end = new Date(nextWeek)
  end.setHours(end.getHours() + 3)

  await pool.query(
    `INSERT INTO reservations (id, building_id, amenity_id, resident_id, unit_id, starts_at, ends_at, status, notes)
     SELECT 'res-demo-1', 'bld-001', 'am-quincho', u.id, u.unit_id, $1, $2, 'confirmed', 'Cumpleaños familia'
     FROM users u WHERE u.email = 'residente@domo.cl'`,
    [nextWeek, end]
  )

  await pool.query(
    `INSERT INTO building_documents
       (id, building_id, title, category, url, description, body_text, requires_signature, signature_kind)
     VALUES
     ('doc-reglamento', 'bld-001', 'Reglamento de copropiedad', 'reglamento', '#',
      'Debe leer y aceptar el reglamento vigente del edificio.',
      'El presente reglamento establece las normas de convivencia, uso de áreas comunes, gastos comunes, mascotas, ruidos y sanciones aplicables a la copropiedad. Al firmar, el residente declara haberlo leído y comprendido en su totalidad.',
      true, 'acknowledgment'),
     ('doc-acta', 'bld-001', 'Acta asamblea Abril 2026', 'acta', '#', '', '', false, NULL),
     ('doc-politica', 'bld-001', 'Política de datos personales', 'general', '#',
      'Acuse con firma manuscrita requerida.',
      'Autorización para el tratamiento de datos según Ley 19.628 en el contexto de la plataforma DomoDesk y administración del edificio.',
      true, 'signature')`
  )

  console.log('[db] Seed administración listo')
}
