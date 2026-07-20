export type VisitStatus = 'expected' | 'checked_in' | 'checked_out' | 'denied'
export type AccessPassType = 'qr' | 'rfid' | 'remote'

export interface SecurityStats {
  visitsToday: number
  visitsExpected: number
  visitsCheckedIn: number
  activePasses: number
  logsToday: number
}

export interface PublicVisitPass {
  visitorName: string
  expectedAt: string
  status: VisitStatus
  unitNumber: string | null
  buildingName: string
  qrExpiresAt: string | null
  expired: boolean
}

export interface VisitRequest {
  id: string
  visitorName: string
  documentId: string
  vehiclePlate: string
  expectedAt: string
  status: VisitStatus
  checkedInAt: string | null
  checkedOutAt: string | null
  notes: string
  hostResidentId: string | null
  hostName: string | null
  unitNumber: string | null
  createdAt: string
  qrToken: string | null
  qrExpiresAt: string | null
}

export interface CreateVisitInput {
  visitorName: string
  documentId?: string
  vehiclePlate?: string
  expectedAt: string
  notes?: string
  hostResidentId?: string | null
}

export interface UpdateVisitInput {
  status?: VisitStatus
  notes?: string
}

export interface AccessPass {
  id: string
  label: string
  passType: AccessPassType
  code: string
  validUntil: string | null
  active: boolean
  residentId: string | null
  residentName: string | null
  unitNumber: string | null
  createdAt: string
}

export interface CreateAccessPassInput {
  label: string
  passType: AccessPassType
  code: string
  validUntil?: string | null
  residentId?: string | null
}

export interface UpdateAccessPassInput {
  active?: boolean
  label?: string
}

export interface SecurityLog {
  id: string
  eventType: string
  message: string
  actorName: string
  visitId: string | null
  createdAt: string
}

export interface CreateLogInput {
  eventType: string
  message: string
}

export interface AuthScope {
  role: 'building' | 'resident' | 'reception'
  buildingId: string
  userId: string
  unitId: string | null
  name: string
}
