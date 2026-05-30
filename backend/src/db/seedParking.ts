import type { Pool } from 'pg'

const BUILDING_ID = 'bld-001'

export async function seedParkingModule(pool: Pool): Promise<void> {
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM building_modules WHERE building_id = $1 AND module_id = 'parking'`,
    [BUILDING_ID]
  )
  if (Number(rows[0]?.count) > 0) return

  await pool.query(
    `INSERT INTO building_modules (building_id, module_id, enabled) VALUES ($1, 'parking', true)
     ON CONFLICT (building_id, module_id) DO NOTHING`,
    [BUILDING_ID]
  )
  console.log('[db] Módulo parking habilitado en Torre Norte')
}

export async function seedParking(pool: Pool): Promise<void> {
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM parking_spots WHERE building_id = $1`,
    [BUILDING_ID]
  )
  if (Number(rows[0]?.count) > 0) {
    await seedParkingModule(pool)
    return
  }

  console.log('[db] Seed estacionamiento Torre Norte...')

  await pool.query(
    `INSERT INTO parking_zones (id, building_id, name, level, sort_order) VALUES
     ('pz-visitas', $1, 'Plazas visita', 'Subterráneo -1', 1),
     ('pz-residentes', $1, 'Residentes', 'Subterráneo -2', 2),
     ('pz-ev', $1, 'Carga EV', 'Subterráneo -1', 3)`,
    [BUILDING_ID]
  )

  const visitorSpots: string[] = []
  for (let i = 1; i <= 20; i++) {
    const code = `V-${String(i).padStart(2, '0')}`
    visitorSpots.push(`('pspot-v${String(i).padStart(2, '0')}', '${BUILDING_ID}', 'pz-visitas', '${code}', 'visitor', 'available')`)
  }

  await pool.query(
    `INSERT INTO parking_spots (id, building_id, zone_id, code, spot_type, status) VALUES
     ${visitorSpots.join(',\n     ')},
     ('pspot-e402', '${BUILDING_ID}', 'pz-residentes', 'E-402', 'resident', 'available'),
     ('pspot-e201', '${BUILDING_ID}', 'pz-residentes', 'E-201', 'resident', 'available'),
     ('pspot-ev01', '${BUILDING_ID}', 'pz-ev', 'EV-01', 'ev', 'available'),
     ('pspot-ev02', '${BUILDING_ID}', 'pz-ev', 'EV-02', 'ev', 'available'),
     ('pspot-ev03', '${BUILDING_ID}', 'pz-ev', 'EV-03', 'ev', 'occupied'),
     ('pspot-m01', '${BUILDING_ID}', 'pz-residentes', 'M-01', 'motorcycle', 'available')`
  )

  await pool.query(
    `INSERT INTO parking_assignments (id, building_id, spot_id, unit_id, active_from, notes) VALUES
     ('passign-402', '${BUILDING_ID}', 'pspot-e402', 'unit-402', CURRENT_DATE, 'Plaza fija depto 402'),
     ('passign-201', '${BUILDING_ID}', 'pspot-e201', 'unit-201', CURRENT_DATE, 'Plaza fija depto 201')`
  )

  const residentRes = await pool.query<{ id: string }>(
    `SELECT id FROM users WHERE email = 'residente@domo.cl' AND building_id = $1`,
    [BUILDING_ID]
  )
  const residentId = residentRes.rows[0]?.id
  if (residentId) {
    await pool.query(
      `INSERT INTO vehicles (id, building_id, resident_id, plate, label, is_primary) VALUES
       ('veh-001', '${BUILDING_ID}', $1, 'ABCD12', 'Toyota Yaris', true),
       ('veh-002', '${BUILDING_ID}', $1, 'FGHI34', 'Moto scooter', false)`,
      [residentId]
    )
    await pool.query(`UPDATE users SET vehicle_plate = 'ABCD12' WHERE id = $1`, [residentId])
  }

  const visitRes = await pool.query<{ id: string; vehicle_plate: string; host_resident_id: string; unit_id: string }>(
    `SELECT id, vehicle_plate, host_resident_id, unit_id FROM visit_requests
     WHERE building_id = $1 AND COALESCE(vehicle_plate, '') <> '' AND status = 'checked_in'
     LIMIT 1`,
    [BUILDING_ID]
  )
  const visit = visitRes.rows[0]

  await pool.query(
    `INSERT INTO parking_sessions (
       id, building_id, spot_id, plate, session_type, status, visit_id,
       host_resident_id, unit_id, driver_name, entry_at, max_hours
     ) VALUES
     ('psess-demo1', '${BUILDING_ID}', 'pspot-v03', 'JKLM56', 'visitor', 'active',
      ${visit ? `'${visit.id}'` : 'NULL'},
      ${visit ? `'${visit.host_resident_id}'` : 'NULL'},
      ${visit ? `'${visit.unit_id}'` : 'NULL'},
      'Visita demo', NOW() - INTERVAL '45 minutes', 4),
     ('psess-demo2', '${BUILDING_ID}', 'pspot-ev03', 'EV9999', 'resident', 'active',
      NULL, ${residentId ? `'${residentId}'` : 'NULL'}, 'unit-402', 'Residente EV', NOW() - INTERVAL '2 hours', 12)`
  )

  await pool.query(`UPDATE parking_spots SET status = 'occupied' WHERE id IN ('pspot-v03', 'pspot-ev03')`)

  await pool.query(
    `INSERT INTO parking_sessions (
       id, building_id, spot_id, plate, session_type, status,
       driver_name, entry_at, exit_at, max_hours
     ) VALUES
     ('psess-done1', '${BUILDING_ID}', 'pspot-v01', 'NOPQ78', 'visitor', 'completed',
      'Visita salida', NOW() - INTERVAL '5 hours', NOW() - INTERVAL '1 hour', 4)`
  )

  await seedParkingModule(pool)
  console.log('[db] Seed estacionamiento completado')
}
