export type ParkingSpotType = 'resident' | 'visitor' | 'disabled' | 'ev' | 'motorcycle' | 'staff'
export type ParkingSpotStatus = 'available' | 'occupied' | 'reserved' | 'out_of_service'
export type ParkingSessionType = 'resident' | 'visitor' | 'temporary' | 'unauthorized'
export type ParkingSessionStatus = 'active' | 'completed' | 'cancelled'

export interface ParkingZone {
  id: string
  name: string
  level: string
  sortOrder: number
  spotCount?: number
}

export interface ParkingSpot {
  id: string
  code: string
  zoneId: string | null
  zoneName: string
  spotType: ParkingSpotType
  status: ParkingSpotStatus
  notes: string
  assignedUnitNumber?: string | null
  activeSessionPlate?: string | null
}

export interface ParkingAssignment {
  id: string
  spotId: string
  spotCode: string
  unitId: string
  unitNumber: string
  activeFrom: string
  activeUntil: string | null
  notes: string
}

export interface Vehicle {
  id: string
  residentId: string
  residentName: string
  unitNumber: string
  plate: string
  label: string
  isPrimary: boolean
}

export interface ParkingSession {
  id: string
  plate: string
  spotId: string | null
  spotCode: string | null
  sessionType: ParkingSessionType
  status: ParkingSessionStatus
  visitId: string | null
  hostResidentId: string | null
  hostName: string | null
  unitNumber: string | null
  driverName: string
  entryAt: string
  exitAt: string | null
  maxHours: number
  notes: string
  minutesInside?: number
  isOverdue?: boolean
}

export interface ParkingDeskStats {
  visitorSpotsTotal: number
  visitorSpotsFree: number
  vehiclesInside: number
  visitsWithVehicleToday: number
  sessionsToday: number
  overdueSessions: number
}

export interface ParkingDeskPayload {
  stats: ParkingDeskStats
  activeSessions: ParkingSession[]
  visitorSpots: ParkingSpot[]
  recentSessions: ParkingSession[]
}

export interface ParkingMyPayload {
  vehicles: Vehicle[]
  assignments: ParkingAssignment[]
  activeSessions: ParkingSession[]
}

export interface SessionFormData {
  plate: string
  sessionType?: ParkingSessionType
  spotId?: string | null
  visitId?: string | null
  hostResidentId?: string | null
  driverName?: string
  maxHours?: number
  notes?: string
  autoAssignVisitor?: boolean
}

export interface SpotFormData {
  code: string
  zoneId?: string | null
  spotType: ParkingSpotType
  status?: ParkingSpotStatus
  notes?: string
}

export interface VehicleFormData {
  plate: string
  label?: string
  isPrimary?: boolean
  residentId?: string
}

export interface AssignmentFormData {
  spotId: string
  unitId: string
  activeFrom?: string
  activeUntil?: string | null
  notes?: string
}

export interface CreateBlacklistInput {
  plate: string
  reason?: string
}

export interface PlateBlacklistEntry {
  id: string
  plate: string
  reason: string
  createdAt: string
}

export const spotTypeLabel: Record<ParkingSpotType, string> = {
  resident: 'Residente',
  visitor: 'Visita',
  disabled: 'Discapacidad',
  ev: 'EV / eléctrico',
  motorcycle: 'Moto',
  staff: 'Personal',
}

export const spotStatusLabel: Record<ParkingSpotStatus, string> = {
  available: 'Libre',
  occupied: 'Ocupada',
  reserved: 'Reservada',
  out_of_service: 'Fuera de servicio',
}

export const sessionTypeLabel: Record<ParkingSessionType, string> = {
  resident: 'Residente',
  visitor: 'Visita',
  temporary: 'Temporal',
  unauthorized: 'No autorizado',
}

export const sessionStatusLabel: Record<ParkingSessionStatus, string> = {
  active: 'Dentro',
  completed: 'Salió',
  cancelled: 'Cancelada',
}
