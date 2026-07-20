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

export interface VisitFormData {
  visitorName: string
  documentId: string
  vehiclePlate: string
  expectedAt: string
  notes: string
  hostResidentId: string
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

export interface AccessPassFormData {
  label: string
  passType: AccessPassType
  code: string
  validUntil: string
  residentId: string
}

export interface SecurityLog {
  id: string
  eventType: string
  message: string
  actorName: string
  visitId: string | null
  createdAt: string
}

export interface LogFormData {
  eventType: string
  message: string
}

export const visitStatusLabel: Record<VisitStatus, string> = {
  expected: 'Esperada',
  checked_in: 'En edificio',
  checked_out: 'Finalizada',
  denied: 'Denegada',
}

export const passTypeLabel: Record<AccessPassType, string> = {
  qr: 'QR',
  rfid: 'RFID',
  remote: 'Remoto',
}
