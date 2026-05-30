import type { Pool } from 'pg'

const BUILDING_ID = 'bld-001'

async function enableModules(pool: Pool): Promise<void> {
  for (const mod of ['maintenance', 'vendors']) {
    await pool.query(
      `INSERT INTO building_modules (building_id, module_id, enabled) VALUES ($1, $2, true)
       ON CONFLICT (building_id, module_id) DO NOTHING`,
      [BUILDING_ID, mod]
    )
  }
}

export async function seedMaintenance(pool: Pool): Promise<void> {
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM vendors WHERE building_id = $1`,
    [BUILDING_ID]
  )
  if (Number(rows[0]?.count) > 0) {
    await pool.query(
      `INSERT INTO maintenance_sla_config (
         building_id, hours_low, hours_medium, hours_high, hours_urgent, warning_percent
       ) VALUES ($1, 168, 72, 24, 8, 80)
       ON CONFLICT (building_id) DO NOTHING`,
      [BUILDING_ID]
    )
    await enableModules(pool)
    return
  }

  console.log('[db] Seed mantenimiento y proveedores Torre Norte...')

  await pool.query(
    `INSERT INTO vendors (id, building_id, name, category, contact_name, phone, email, notes) VALUES
     ('vnd-asc', $1, 'Ascensores Andes', 'elevator', 'Pedro Rojas', '+56 9 1111 2222', 'servicio@andes.cl', 'Contrato anual mantención'),
     ('vnd-plu', $1, 'Plomería Express', 'plumbing', 'María López', '+56 9 3333 4444', 'emergencias@plex.cl', '24/7 emergencias'),
     ('vnd-ele', $1, 'ElectroSur', 'electrical', 'Carlos Vega', '+56 9 5555 6666', 'contacto@electrosur.cl', ''),
     ('vnd-cln', $1, 'Limpieza Total', 'cleaning', 'Ana Díaz', '+56 2 2345 6789', 'admin@limpiezatotal.cl', 'Áreas comunes'),
     ('vnd-hvac', $1, 'ClimaEdificios', 'hvac', 'Roberto Núñez', '+56 9 7777 8888', 'roberto@climaed.cl', 'Calderas y A/C')`,
    [BUILDING_ID]
  )

  const residentRes = await pool.query<{ id: string; unit_id: string }>(
    `SELECT id, unit_id::text FROM users WHERE email = 'residente@domo.cl' AND building_id = $1`,
    [BUILDING_ID]
  )
  const resident = residentRes.rows[0]

  await pool.query(
    `INSERT INTO maintenance_tickets (
       id, building_id, reporter_id, unit_id, vendor_id, title, description,
       category, priority, status, area_type, location_detail
     ) VALUES
     ('tkt-001', $1, $2, 'unit-402', 'vnd-asc', 'Ascensor piso 4 hace ruido',
      'Desde ayer el ascensor cruje al subir al piso 4.', 'elevator', 'high', 'in_progress', 'common', 'Ascensor torre A'),
     ('tkt-002', $1, $2, 'unit-402', NULL, 'Filtración baño principal',
      'Humedad en techo del baño, posible filtración del depto superior.', 'plumbing', 'medium', 'open', 'unit', 'Depto 402'),
     ('tkt-003', $1, NULL, NULL, 'vnd-cln', 'Limpieza hall subterráneo',
      'Manchas en piso del estacionamiento visitas.', 'cleaning', 'low', 'waiting_vendor', 'common', 'Subterráneo -1'),
     ('tkt-004', $1, NULL, NULL, 'vnd-ele', 'Luminaria pasillo apagada',
      'Sector pasillo unidades 201-205.', 'electrical', 'medium', 'resolved', 'common', 'Piso 2')`,
    [BUILDING_ID, resident?.id ?? null]
  )

  await pool.query(
    `UPDATE maintenance_tickets SET resolved_at = NOW() - INTERVAL '2 days' WHERE id = 'tkt-004'`
  )

  await pool.query(
    `INSERT INTO maintenance_ticket_events (id, ticket_id, event_type, message, actor_name) VALUES
     ('tev-1', 'tkt-001', 'created', 'Ticket creado por residente', 'Residente Demo'),
     ('tev-2', 'tkt-001', 'status', 'Estado → in_progress', 'Administración Torre Norte'),
     ('tev-3', 'tkt-001', 'vendor', 'Proveedor asignado: Ascensores Andes', 'Administración Torre Norte'),
     ('tev-4', 'tkt-004', 'created', 'Reporte conserjería', 'Alex Morgan'),
     ('tev-5', 'tkt-004', 'status', 'Estado → resolved', 'Administración Torre Norte')`
  )

  await pool.query(
    `INSERT INTO maintenance_sla_config (
       building_id, hours_low, hours_medium, hours_high, hours_urgent, warning_percent
     ) VALUES ($1, 168, 72, 24, 8, 80)
     ON CONFLICT (building_id) DO NOTHING`,
    [BUILDING_ID]
  )

  await enableModules(pool)
  console.log('[db] Seed mantenimiento completado')
}
