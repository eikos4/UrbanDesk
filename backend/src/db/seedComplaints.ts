import type { Pool } from 'pg'

const BUILDING_ID = 'bld-001'

export async function seedComplaints(pool: Pool): Promise<void> {
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM maintenance_tickets
     WHERE building_id = $1 AND ticket_kind = 'complaint'`,
    [BUILDING_ID]
  )
  if (Number(rows[0]?.count) > 0) {
    await pool.query(
      `INSERT INTO building_modules (building_id, module_id, enabled) VALUES ($1, 'complaints', true)
       ON CONFLICT (building_id, module_id) DO NOTHING`,
      [BUILDING_ID]
    )
    return
  }

  const resident = await pool.query<{ id: string; unit_id: string }>(
    `SELECT id, unit_id::text FROM users WHERE email = 'residente@domo.cl' AND building_id = $1`,
    [BUILDING_ID]
  )
  const r = resident.rows[0]
  if (!r) return

  console.log('[db] Seed reclamos demo...')

  await pool.query(
    `INSERT INTO maintenance_tickets (
       id, building_id, reporter_id, unit_id, title, description, category,
       priority, ticket_kind, complaint_category, reference_code,
       area_type, location_detail, status, due_at, sla_warning_at
     ) VALUES
     ('cmp-001', $1, $2, 'unit-402', 'Ruidos nocturnos reiterados', 
      'Vecino del piso superior con música después de las 23:00 hrs los fines de semana.',
      'other', 'high', 'complaint', 'noise', 'RC-250101-001', 'unit', 'Depto superior', 'open',
      NOW() + INTERVAL '48 hours', NOW() + INTERVAL '38 hours'),
     ('cmp-002', $1, $2, 'unit-402', 'Sugerencia: más contenedores reciclaje',
      'En subterráneo -1 solo hay un punto de reciclaje y se llena rápido.',
      'other', 'low', 'suggestion', 'common_areas', 'RC-250101-002', 'common', 'Subterráneo -1', 'in_progress',
      NOW() + INTERVAL '336 hours', NOW() + INTERVAL '268 hours')`,
    [BUILDING_ID, r.id]
  )

  await pool.query(
    `UPDATE maintenance_tickets SET admin_response = 'Se contactó al residente. Segunda advertencia enviada.'
     WHERE id = 'cmp-002'`
  )

  await pool.query(
    `INSERT INTO building_modules (building_id, module_id, enabled) VALUES ($1, 'complaints', true)
     ON CONFLICT (building_id, module_id) DO NOTHING`,
    [BUILDING_ID]
  )

  console.log('[db] Seed reclamos completado')
}
