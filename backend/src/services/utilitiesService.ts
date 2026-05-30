import { pool } from '../config/db.js'
import type {
  AddReadingInput,
  CreateMeterInput,
  DailyConsumptionPoint,
  PeriodComparison,
  UnitConsumptionRank,
  UtilitiesDashboard,
  UtilitiesScope,
  UtilityAlert,
  UtilityMeter,
  UtilityMeterType,
  UtilityReading,
} from '../types/utilities.js'

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}`
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function toUtilitiesScope(auth: {
  role: string
  userId: string
  buildingId: string | null
}): UtilitiesScope | null {
  if (!auth.buildingId || (auth.role !== 'building' && auth.role !== 'reception')) return null
  return {
    role: auth.role as 'building' | 'reception',
    userId: auth.userId,
    buildingId: auth.buildingId,
  }
}

const meterSelect = `
  m.id, m.building_id AS "buildingId", m.unit_id AS "unitId",
  un.number AS "unitNumber", m.iot_device_id AS "iotDeviceId",
  m.meter_type::text AS "meterType", m.name, m.location,
  m.serial_number AS "serialNumber", m.unit_label AS "unitLabel",
  m.is_active AS "isActive", m.created_at::text AS "createdAt",
  lr.read_at::text AS "lastReadingAt", lr.value::float AS "lastValue"
`

async function fetchMeters(buildingId: string): Promise<UtilityMeter[]> {
  const { rows } = await pool.query(
    `SELECT ${meterSelect}
     FROM utility_meters m
     LEFT JOIN units un ON un.id = m.unit_id
     LEFT JOIN LATERAL (
       SELECT read_at, value FROM utility_readings r
       WHERE r.meter_id = m.id ORDER BY read_at DESC LIMIT 1
     ) lr ON true
     WHERE m.building_id = $1
     ORDER BY m.meter_type, un.number NULLS FIRST, m.name`,
    [buildingId]
  )
  return rows.map((r) => ({ ...r, meterType: r.meterType as UtilityMeterType }))
}

type ReadingRow = { read_at: Date; value: string }

async function dailyConsumptionByMeter(
  meterId: string,
  from: Date,
  to: Date
): Promise<Map<string, number>> {
  const { rows } = await pool.query<ReadingRow>(
    `SELECT read_at, value::text FROM utility_readings
     WHERE meter_id = $1 AND read_at >= $2 AND read_at <= $3
     ORDER BY read_at ASC`,
    [meterId, from, to]
  )

  const byDay = new Map<string, number[]>()
  for (const r of rows) {
    const k = dayKey(new Date(r.read_at))
    const vals = byDay.get(k) ?? []
    vals.push(Number(r.value))
    byDay.set(k, vals)
  }

  const dailyMax = new Map<string, number>()
  for (const [k, vals] of byDay) {
    dailyMax.set(k, Math.max(...vals))
  }

  const sortedDays = [...dailyMax.keys()].sort()
  const consumption = new Map<string, number>()
  let prev: number | null = null
  for (const d of sortedDays) {
    const cur = dailyMax.get(d)!
    if (prev != null && cur >= prev) {
      consumption.set(d, cur - prev)
    }
    prev = cur
  }
  return consumption
}

async function buildingDailyTotals(
  buildingId: string,
  meterType: UtilityMeterType,
  from: Date,
  to: Date
): Promise<Map<string, number>> {
  const { rows } = await pool.query<{ id: string }>(
    `SELECT id FROM utility_meters WHERE building_id = $1 AND meter_type = $2 AND is_active = true`,
    [buildingId, meterType]
  )

  const totals = new Map<string, number>()
  for (const m of rows) {
    const daily = await dailyConsumptionByMeter(m.id, from, to)
    for (const [d, v] of daily) {
      totals.set(d, (totals.get(d) ?? 0) + v)
    }
  }
  return totals
}

function sumMap(m: Map<string, number>): number {
  let s = 0
  for (const v of m.values()) s += v
  return s
}

function pctChange(current: number, previous: number): number {
  if (previous <= 0) return current > 0 ? 100 : 0
  return Math.round(((current - previous) / previous) * 1000) / 10
}

export async function runUtilitiesAnalysis(buildingId: string): Promise<void> {
  const meters = await fetchMeters(buildingId)
  const now = new Date()
  const from = new Date(now)
  from.setDate(from.getDate() - 45)

  for (const meter of meters.filter((m) => m.isActive && m.unitId)) {
    const daily = await dailyConsumptionByMeter(meter.id, from, now)
    const days = [...daily.entries()].sort((a, b) => a[0].localeCompare(b[0]))
    if (days.length < 10) continue

    const values = days.map(([, v]) => v)
    const recent = values.slice(-3)
    const baselineSlice = values.slice(-30, -3)
    if (baselineSlice.length < 5) continue

    const baseline =
      baselineSlice.reduce((a, b) => a + b, 0) / baselineSlice.length
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length
    const lastDay = values[values.length - 1] ?? 0

    if (meter.meterType === 'water' && baseline > 0 && recentAvg > baseline * 1.35) {
      await upsertAlert(buildingId, {
        meterId: meter.id,
        unitId: meter.unitId,
        kind: 'leak_suspected',
        title: `Posible fuga de agua — Depto ${meter.unitNumber ?? '?'}`,
        description: `Consumo promedio últimos 3 días (${recentAvg.toFixed(2)} m³/día) supera en ${pctChange(recentAvg, baseline)}% el promedio histórico (${baseline.toFixed(2)} m³/día). Revise instalaciones y medidor.`,
        severity: 'high',
        metricValue: recentAvg,
        baselineValue: baseline,
      })
    }

    if (baseline > 0 && lastDay > baseline * 2) {
      await upsertAlert(buildingId, {
        meterId: meter.id,
        unitId: meter.unitId,
        kind: 'consumption_spike',
        title: `Pico de consumo — ${meter.name}`,
        description: `Lectura del último día (${lastDay.toFixed(2)} ${meter.unitLabel}) duplica el promedio reciente (${baseline.toFixed(2)}).`,
        severity: meter.meterType === 'water' ? 'high' : 'medium',
        metricValue: lastDay,
        baselineValue: baseline,
      })
    }
  }

  const unitTotals = await computeUnitRankings(buildingId, 30)
  if (unitTotals.length >= 2) {
    const elecValues = unitTotals.map((u) => u.electricityKwh).filter((v) => v > 0)
    const median =
      elecValues.length > 0
        ? [...elecValues].sort((a, b) => a - b)[Math.floor(elecValues.length / 2)]
        : 0
    const top = unitTotals[0]
    if (top && median > 0 && top.electricityKwh > median * 1.8) {
      await upsertAlert(buildingId, {
        meterId: null,
        unitId: top.unitId,
        kind: 'high_consumer',
        title: `Mayor consumo eléctrico — Depto ${top.unitNumber}`,
        description: `Unidad con ${top.electricityKwh.toFixed(1)} kWh en 30 días (${top.electricityVsAvgPct}% sobre el promedio del edificio).`,
        severity: 'medium',
        metricValue: top.electricityKwh,
        baselineValue: median,
      })
    }
  }
}

async function upsertAlert(
  buildingId: string,
  input: {
    meterId: string | null
    unitId: string | null
    kind: string
    title: string
    description: string
    severity: string
    metricValue: number
    baselineValue: number
  }
): Promise<void> {
  const { rows } = await pool.query(
    `SELECT id FROM utility_alerts
     WHERE building_id = $1 AND alert_kind = $2::utility_alert_kind
       AND status = 'open'
       AND ($3::varchar IS NULL OR meter_id = $3)
       AND ($4::varchar IS NULL OR unit_id = $4)
     LIMIT 1`,
    [buildingId, input.kind, input.meterId, input.unitId]
  )
  if (rows.length > 0) {
    await pool.query(
      `UPDATE utility_alerts SET description = $1, metric_value = $2, baseline_value = $3, detected_at = NOW()
       WHERE id = $4`,
      [input.description, input.metricValue, input.baselineValue, rows[0].id]
    )
    return
  }
  await pool.query(
    `INSERT INTO utility_alerts
       (id, building_id, meter_id, unit_id, alert_kind, title, description, severity, metric_value, baseline_value)
     VALUES ($1, $2, $3, $4, $5::utility_alert_kind, $6, $7, $8, $9, $10)`,
    [
      nextId('ual'),
      buildingId,
      input.meterId,
      input.unitId,
      input.kind,
      input.title,
      input.description,
      input.severity,
      input.metricValue,
      input.baselineValue,
    ]
  )
}

async function computeUnitRankings(
  buildingId: string,
  days: number
): Promise<UnitConsumptionRank[]> {
  const now = new Date()
  const from = new Date(now)
  from.setDate(from.getDate() - days)

  const meters = await fetchMeters(buildingId)
  const byUnit = new Map<
    string,
    { unitNumber: string; electricity: number; water: number }
  >()

  for (const m of meters) {
    if (!m.unitId) continue
    const daily = await dailyConsumptionByMeter(m.id, from, now)
    const total = [...daily.values()].reduce((a, b) => a + b, 0)
    const entry = byUnit.get(m.unitId) ?? {
      unitNumber: m.unitNumber ?? '?',
      electricity: 0,
      water: 0,
    }
    if (m.meterType === 'electricity') entry.electricity += total
    else entry.water += total
    byUnit.set(m.unitId, entry)
  }

  const list = [...byUnit.entries()].map(([unitId, v]) => ({
    unitId,
    unitNumber: v.unitNumber,
    label: `Depto ${v.unitNumber}`,
    electricityKwh: Math.round(v.electricity * 10) / 10,
    waterM3: Math.round(v.water * 100) / 100,
    electricityVsAvgPct: 0,
    waterVsAvgPct: 0,
    rank: 0,
  }))

  const avgE =
    list.length > 0 ? list.reduce((s, u) => s + u.electricityKwh, 0) / list.length : 0
  const avgW = list.length > 0 ? list.reduce((s, u) => s + u.waterM3, 0) / list.length : 0

  for (const u of list) {
    u.electricityVsAvgPct = pctChange(u.electricityKwh, avgE)
    u.waterVsAvgPct = pctChange(u.waterM3, avgW)
  }

  list.sort((a, b) => b.electricityKwh + b.waterM3 * 100 - (a.electricityKwh + a.waterM3 * 100))
  list.forEach((u, i) => {
    u.rank = i + 1
  })
  return list
}

export async function getUtilitiesDashboard(
  buildingId: string,
  periodDays = 30
): Promise<UtilitiesDashboard> {
  await runUtilitiesAnalysis(buildingId)

  const now = new Date()
  const from = new Date(now)
  from.setDate(from.getDate() - periodDays)
  const prevFrom = new Date(from)
  prevFrom.setDate(prevFrom.getDate() - periodDays)

  const [elecCur, elecPrev, waterCur, waterPrev] = await Promise.all([
    buildingDailyTotals(buildingId, 'electricity', from, now),
    buildingDailyTotals(buildingId, 'electricity', prevFrom, from),
    buildingDailyTotals(buildingId, 'water', from, now),
    buildingDailyTotals(buildingId, 'water', prevFrom, from),
  ])

  const elecTotal = sumMap(elecCur)
  const waterTotal = sumMap(waterCur)

  const allDays = new Set([...elecCur.keys(), ...waterCur.keys()])
  const dailySeries: DailyConsumptionPoint[] = [...allDays]
    .sort()
    .map((date) => ({
      date,
      electricity: Math.round((elecCur.get(date) ?? 0) * 10) / 10,
      water: Math.round((waterCur.get(date) ?? 0) * 100) / 100,
    }))

  const periodComparisons: PeriodComparison[] = [
    {
      label: 'Electricidad (kWh)',
      current: Math.round(elecTotal),
      previous: Math.round(sumMap(elecPrev)),
      changePct: pctChange(elecTotal, sumMap(elecPrev)),
    },
    {
      label: 'Agua (m³)',
      current: Math.round(waterTotal * 100) / 100,
      previous: Math.round(sumMap(waterPrev) * 100) / 100,
      changePct: pctChange(waterTotal, sumMap(waterPrev)),
    },
  ]

  const meters = await fetchMeters(buildingId)
  const { rows: alertRows } = await pool.query(
    `SELECT a.id, a.building_id AS "buildingId", a.meter_id AS "meterId",
            a.unit_id AS "unitId", un.number AS "unitNumber", m.name AS "meterName",
            a.alert_kind::text AS "alertKind", a.status::text AS "status",
            a.title, a.description, a.severity,
            a.metric_value::float AS "metricValue", a.baseline_value::float AS "baselineValue",
            a.detected_at::text AS "detectedAt"
     FROM utility_alerts a
     LEFT JOIN units un ON un.id = a.unit_id
     LEFT JOIN utility_meters m ON m.id = a.meter_id
     WHERE a.building_id = $1 AND a.status IN ('open', 'acknowledged')
     ORDER BY a.detected_at DESC
     LIMIT 12`,
    [buildingId]
  )

  const { rows: openCount } = await pool.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count FROM utility_alerts
     WHERE building_id = $1 AND status = 'open'`,
    [buildingId]
  )

  const topConsumers = await computeUnitRankings(buildingId, periodDays)

  return {
    periodDays,
    summary: {
      electricityKwh: Math.round(elecTotal),
      waterM3: Math.round(waterTotal * 100) / 100,
      electricityChangePct: periodComparisons[0].changePct,
      waterChangePct: periodComparisons[1].changePct,
      openAlerts: Number(openCount[0]?.count ?? 0),
      activeMeters: meters.filter((m) => m.isActive).length,
      iotLinkedMeters: meters.filter((m) => m.iotDeviceId).length,
    },
    topConsumers: topConsumers.slice(0, 8),
    dailySeries,
    periodComparisons,
    alerts: alertRows as UtilityAlert[],
    meters,
  }
}

export async function listMeters(buildingId: string): Promise<UtilityMeter[]> {
  return fetchMeters(buildingId)
}

export async function createMeter(
  buildingId: string,
  input: CreateMeterInput
): Promise<UtilityMeter> {
  const id = nextId('um')
  const unitLabel =
    input.unitLabel ?? (input.meterType === 'electricity' ? 'kWh' : 'm³')
  await pool.query(
    `INSERT INTO utility_meters
       (id, building_id, unit_id, iot_device_id, meter_type, name, location, serial_number, unit_label)
     VALUES ($1, $2, $3, $4, $5::utility_meter_type, $6, $7, $8, $9)`,
    [
      id,
      buildingId,
      input.unitId ?? null,
      input.iotDeviceId ?? null,
      input.meterType,
      input.name,
      input.location ?? '',
      input.serialNumber ?? '',
      unitLabel,
    ]
  )
  const meters = await fetchMeters(buildingId)
  return meters.find((m) => m.id === id)!
}

export async function addReading(
  buildingId: string,
  meterId: string,
  input: AddReadingInput
): Promise<UtilityReading> {
  const { rows: m } = await pool.query(
    `SELECT id FROM utility_meters WHERE id = $1 AND building_id = $2`,
    [meterId, buildingId]
  )
  if (!m[0]) throw new Error('Medidor no encontrado')

  const readAt = input.readAt ? new Date(input.readAt) : new Date()
  if (Number.isNaN(readAt.getTime())) throw new Error('Fecha de lectura inválida')
  if (input.value < 0) throw new Error('El valor no puede ser negativo')

  const { rows: prev } = await pool.query<{ value: string }>(
    `SELECT value::text FROM utility_readings
     WHERE meter_id = $1 ORDER BY read_at DESC LIMIT 1`,
    [meterId]
  )
  const prevVal = prev[0] ? Number(prev[0].value) : null
  if (prevVal != null && input.value < prevVal) {
    throw new Error('La lectura acumulada no puede ser menor que la anterior')
  }

  const id = nextId('ur')
  const source = input.source ?? 'manual'
  await pool.query(
    `INSERT INTO utility_readings (id, meter_id, building_id, value, read_at, source, notes)
     VALUES ($1, $2, $3, $4, $5, $6::utility_reading_source, $7)`,
    [id, meterId, buildingId, input.value, readAt, source, input.notes ?? '']
  )

  if (input.source === 'iot') {
    await pool.query(
      `UPDATE iot_devices SET sensor_value = $1, is_online = true WHERE id = (
         SELECT iot_device_id FROM utility_meters WHERE id = $2
       )`,
      [input.value, meterId]
    )
  }

  const consumption =
    prevVal != null ? Math.round((input.value - prevVal) * 1000) / 1000 : null

  return {
    id,
    meterId,
    buildingId,
    value: input.value,
    readAt: readAt.toISOString(),
    source,
    notes: input.notes ?? '',
    consumptionSincePrevious: consumption,
  }
}

export async function listReadings(
  buildingId: string,
  meterId: string,
  limit = 60
): Promise<UtilityReading[]> {
  const { rows } = await pool.query(
    `SELECT id, meter_id AS "meterId", building_id AS "buildingId",
            value::float AS value, read_at::text AS "readAt",
            source::text AS source, notes
     FROM utility_readings
     WHERE building_id = $1 AND meter_id = $2
     ORDER BY read_at DESC
     LIMIT $3`,
    [buildingId, meterId, limit]
  )

  const chronological = [...rows].reverse()
  let prev: number | null = null
  const withConsumption = chronological.map((r) => {
    const consumption = prev != null ? Math.round((r.value - prev) * 1000) / 1000 : null
    prev = r.value
    return { ...r, consumptionSincePrevious: consumption }
  })
  return withConsumption.reverse()
}

export async function listAlerts(buildingId: string): Promise<UtilityAlert[]> {
  const { rows } = await pool.query(
    `SELECT a.id, a.building_id AS "buildingId", a.meter_id AS "meterId",
            a.unit_id AS "unitId", un.number AS "unitNumber", m.name AS "meterName",
            a.alert_kind::text AS "alertKind", a.status::text AS "status",
            a.title, a.description, a.severity,
            a.metric_value::float AS "metricValue", a.baseline_value::float AS "baselineValue",
            a.detected_at::text AS "detectedAt"
     FROM utility_alerts a
     LEFT JOIN units un ON un.id = a.unit_id
     LEFT JOIN utility_meters m ON m.id = a.meter_id
     WHERE a.building_id = $1
     ORDER BY a.detected_at DESC
     LIMIT 50`,
    [buildingId]
  )
  return rows as UtilityAlert[]
}

export async function acknowledgeAlert(
  buildingId: string,
  alertId: string,
  userId: string,
  status: 'acknowledged' | 'resolved' = 'acknowledged'
): Promise<UtilityAlert | null> {
  const { rows } = await pool.query(
    `UPDATE utility_alerts SET status = $1::utility_alert_status,
            acknowledged_at = NOW(), acknowledged_by = $2
     WHERE id = $3 AND building_id = $4
     RETURNING id`,
    [status, userId, alertId, buildingId]
  )
  if (!rows[0]) return null
  const alerts = await listAlerts(buildingId)
  return alerts.find((a) => a.id === alertId) ?? null
}

export async function syncReadingFromIot(
  buildingId: string,
  iotDeviceId: string,
  value: number
): Promise<UtilityReading | null> {
  const { rows } = await pool.query<{ id: string }>(
    `SELECT id FROM utility_meters
     WHERE building_id = $1 AND iot_device_id = $2 AND is_active = true`,
    [buildingId, iotDeviceId]
  )
  if (!rows[0]) return null
  return addReading(buildingId, rows[0].id, {
    value,
    source: 'iot',
    notes: 'Lectura automática desde sensor IoT',
  })
}
