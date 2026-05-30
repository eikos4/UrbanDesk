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

export interface CreateZoneInput {
  name: string
  level?: string
  sortOrder?: number
}

export interface CreateSpotInput {
  code: string
  zoneId?: string | null
  spotType: ParkingSpotType
  status?: ParkingSpotStatus
  notes?: string
}

export interface UpdateSpotInput {
  status?: ParkingSpotStatus
  spotType?: ParkingSpotType
  notes?: string
  zoneId?: string | null
}

export interface CreateAssignmentInput {
  spotId: string
  unitId: string
  activeFrom?: string
  activeUntil?: string | null
  notes?: string
}

export interface CreateVehicleInput {
  plate: string
  label?: string
  isPrimary?: boolean
}

export interface CreateSessionInput {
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

export interface UpdateSessionInput {
  status?: ParkingSessionStatus
  spotId?: string | null
  notes?: string
  exitAt?: string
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
