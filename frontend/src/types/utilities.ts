export type UtilityMeterType = 'electricity' | 'water'
export type UtilityReadingSource = 'manual' | 'iot' | 'import'
export type UtilityAlertKind = 'leak_suspected' | 'consumption_spike' | 'high_consumer' | 'meter_offline'
export type UtilityAlertStatus = 'open' | 'acknowledged' | 'resolved'

export interface UtilityMeter {
  id: string
  buildingId: string
  unitId: string | null
  unitNumber: string | null
  iotDeviceId: string | null
  meterType: UtilityMeterType
  name: string
  location: string
  serialNumber: string
  unitLabel: string
  isActive: boolean
  createdAt: string
  lastReadingAt: string | null
  lastValue: number | null
}

export interface UtilityReading {
  id: string
  meterId: string
  buildingId: string
  value: number
  readAt: string
  source: UtilityReadingSource
  notes: string
  consumptionSincePrevious: number | null
}

export interface UtilityAlert {
  id: string
  buildingId: string
  meterId: string | null
  unitId: string | null
  unitNumber: string | null
  meterName: string | null
  alertKind: UtilityAlertKind
  status: UtilityAlertStatus
  title: string
  description: string
  severity: string
  metricValue: number | null
  baselineValue: number | null
  detectedAt: string
}

export interface UnitConsumptionRank {
  unitId: string | null
  unitNumber: string
  label: string
  electricityKwh: number
  waterM3: number
  electricityVsAvgPct: number
  waterVsAvgPct: number
  rank: number
}

export interface DailyConsumptionPoint {
  date: string
  electricity: number
  water: number
}

export interface PeriodComparison {
  label: string
  current: number
  previous: number
  changePct: number
}

export interface UtilitiesDashboard {
  periodDays: number
  summary: {
    electricityKwh: number
    waterM3: number
    electricityChangePct: number
    waterChangePct: number
    openAlerts: number
    activeMeters: number
    iotLinkedMeters: number
  }
  topConsumers: UnitConsumptionRank[]
  dailySeries: DailyConsumptionPoint[]
  periodComparisons: PeriodComparison[]
  alerts: UtilityAlert[]
  meters: UtilityMeter[]
}

export interface CreateMeterFormData {
  name: string
  meterType: UtilityMeterType
  unitId?: string | null
  location?: string
  serialNumber?: string
  unitLabel?: string
  iotDeviceId?: string | null
}

export interface AddReadingFormData {
  value: number
  readAt?: string
  notes?: string
}

export const meterTypeLabel: Record<UtilityMeterType, string> = {
  electricity: 'Electricidad',
  water: 'Agua',
}

export const alertKindLabel: Record<UtilityAlertKind, string> = {
  leak_suspected: 'Posible fuga',
  consumption_spike: 'Pico de consumo',
  high_consumer: 'Alto consumidor',
  meter_offline: 'Medidor sin lectura',
}
