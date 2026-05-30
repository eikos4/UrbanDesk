import type { Pool } from 'pg'

/** Historial de consumo demo: medidores por depto + áreas comunes, con patrón de fuga en 201 */
export async function seedUtilities(pool: Pool): Promise<void> {
  const buildingId = 'bld-001'
  const { rows } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM utility_meters WHERE building_id = $1`,
    [buildingId]
  )
  if (Number(rows[0]?.count) > 0) return

  console.log('[db] Seed servicios (consumo eléctrico/hídrico bld-001)...')

  await pool.query(
    `INSERT INTO building_modules (building_id, module_id, enabled) VALUES ($1, 'utilities', true)
     ON CONFLICT (building_id, module_id) DO UPDATE SET enabled = true`,
    [buildingId]
  )

  const meters: { id: string; unitId: string | null; type: string; name: string; loc: string; serial: string; unit: string }[] = [
    { id: 'um-elec-common', unitId: null, type: 'electricity', name: 'Red general edificio', loc: 'Sala eléctrica', serial: 'ELC-MAIN-01', unit: 'kWh' },
    { id: 'um-water-common', unitId: null, type: 'water', name: 'Entrada agua potable', loc: 'Cuarto bombas', serial: 'H2O-MAIN-01', unit: 'm³' },
    { id: 'um-elec-201', unitId: 'unit-201', type: 'electricity', name: 'Medidor eléctrico 201', loc: 'Depto 201', serial: 'ELC-201', unit: 'kWh' },
    { id: 'um-water-201', unitId: 'unit-201', type: 'water', name: 'Medidor agua 201', loc: 'Depto 201', serial: 'H2O-201', unit: 'm³' },
    { id: 'um-elec-402', unitId: 'unit-402', type: 'electricity', name: 'Medidor eléctrico 402', loc: 'Depto 402', serial: 'ELC-402', unit: 'kWh' },
    { id: 'um-water-402', unitId: 'unit-402', type: 'water', name: 'Medidor agua 402', loc: 'Depto 402', serial: 'H2O-402', unit: 'm³' },
  ]

  for (const m of meters) {
    await pool.query(
      `INSERT INTO utility_meters (id, building_id, unit_id, meter_type, name, location, serial_number, unit_label)
       VALUES ($1, $2, $3, $4::utility_meter_type, $5, $6, $7, $8)`,
      [m.id, buildingId, m.unitId, m.type, m.name, m.loc, m.serial, m.unit]
    )
  }

  const days = 75
  const now = new Date()

  const dailyDelta: Record<string, (dayIndex: number) => number> = {
    'um-elec-common': (i) => 180 + Math.sin(i / 7) * 25 + (i % 30) * 0.5,
    'um-water-common': (i) => 12 + Math.sin(i / 5) * 2,
    'um-elec-201': (i) => 8 + (i % 14) * 0.2,
    'um-water-201': (i) => {
      const base = 0.35
      if (i > days - 18) return base + 0.55 + (i - (days - 18)) * 0.04
      return base + Math.random() * 0.08
    },
    'um-elec-402': (i) => 14 + Math.sin(i / 4) * 3 + (i > 40 ? 2 : 0),
    'um-water-402': (i) => 0.42 + Math.sin(i / 6) * 0.06,
  }

  for (const m of meters) {
    let cumulative = 1000 + Math.random() * 500
    const deltaFn = dailyDelta[m.id] ?? (() => 1)

    for (let d = days; d >= 0; d--) {
      const readAt = new Date(now)
      readAt.setDate(readAt.getDate() - d)
      readAt.setHours(12, 0, 0, 0)
      const dayIndex = days - d
      cumulative += deltaFn(dayIndex)
      const id = `ur-${m.id}-${dayIndex}`
      await pool.query(
        `INSERT INTO utility_readings (id, meter_id, building_id, value, read_at, source, notes)
         VALUES ($1, $2, $3, $4, $5, 'import', 'Lectura histórica demo')`,
        [id, m.id, buildingId, Math.round(cumulative * 100) / 100, readAt]
      )
    }
  }
}
