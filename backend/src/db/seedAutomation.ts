import type { Pool } from 'pg'

export async function seedAutomation(pool: Pool): Promise<void> {
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM iot_devices WHERE building_id = 'bld-001'`
  )
  if (Number(rows[0]?.count) > 0) return

  console.log('[db] Seed automatización (bld-001)...')

  await pool.query(
    `INSERT INTO iot_devices (id, building_id, unit_id, name, device_type, protocol, location, is_online, is_on, sensor_value) VALUES
     ('dev-lobby', 'bld-001', NULL, 'Iluminación lobby', 'light', 'matter', 'Hall principal', TRUE, TRUE, NULL),
     ('dev-park', 'bld-001', NULL, 'Sensor estacionamiento', 'sensor', 'zigbee', 'Subterráneo -1', TRUE, FALSE, 12.5)`
  )

  await pool.query(
    `INSERT INTO iot_devices (id, building_id, unit_id, owner_id, name, device_type, protocol, location, is_online, is_on, sensor_value)
     SELECT 'dev-402-luz', 'bld-001', u.unit_id, u.id, 'Luz living', 'light', 'wifi', 'Living', TRUE, FALSE, NULL
     FROM users u WHERE u.email = 'residente@domo.cl'`
  )

  await pool.query(
    `INSERT INTO iot_devices (id, building_id, unit_id, owner_id, name, device_type, protocol, location, is_online, is_on, sensor_value)
     SELECT 'dev-402-temp', 'bld-001', u.unit_id, u.id, 'Sensor temperatura', 'sensor', 'wifi', 'Dormitorio', TRUE, FALSE, 22.3
     FROM users u WHERE u.email = 'residente@domo.cl'`
  )

  await pool.query(
    `INSERT INTO iot_devices (id, building_id, unit_id, owner_id, name, device_type, protocol, location, is_online, is_on)
     SELECT 'dev-201-switch', 'bld-001', u.unit_id, u.id, 'Enchufe balcón', 'switch', 'zigbee', 'Balcón', TRUE, TRUE
     FROM users u WHERE u.email = 'vecino1@domo.cl'`
  )

  const llegadaActions = JSON.stringify([
    { deviceId: 'dev-402-luz', isOn: true },
    { deviceId: 'dev-lobby', isOn: true },
  ])

  const nocheActions = JSON.stringify([
    { deviceId: 'dev-402-luz', isOn: false },
    { deviceId: 'dev-lobby', isOn: false },
  ])

  await pool.query(
    `INSERT INTO automation_scenes (id, building_id, unit_id, owner_id, name, scene_kind, actions)
     SELECT 'scene-llegada', 'bld-001', u.unit_id, u.id, 'Llegada a casa', 'home', $1::jsonb
     FROM users u WHERE u.email = 'residente@domo.cl'`,
    [llegadaActions]
  )

  await pool.query(
    `INSERT INTO automation_scenes (id, building_id, unit_id, owner_id, name, scene_kind, actions)
     SELECT 'scene-noche', 'bld-001', u.unit_id, u.id, 'Modo noche', 'night', $1::jsonb
     FROM users u WHERE u.email = 'residente@domo.cl'`,
    [nocheActions]
  )

  await pool.query(
    `INSERT INTO automation_scenes (id, building_id, name, scene_kind, actions) VALUES
     ('scene-edificio-off', 'bld-001', 'Áreas comunes off', 'away', $1::jsonb)`,
    [JSON.stringify([{ deviceId: 'dev-lobby', isOn: false }])]
  )

  console.log('[db] Seed automatización listo')
}
