import type { SecurityLog, VisitRequest } from './security'

export type ParcelStatus = 'pending' | 'notified' | 'picked_up'

export interface ParcelDelivery {
  id: string
  carrier: string
  description: string
  trackingCode: string
  status: ParcelStatus
  residentId: string
  residentName: string
  unitNumber: string | null
  receivedByName: string
  notifiedAt: string | null
  pickedUpAt: string | null
  createdAt: string
}

export interface ParcelFormData {
  residentId: string
  carrier: string
  description: string
  trackingCode: string
}

export interface ReceptionBuilding {
  id: string
  name: string
  address: string
  city: string
  unitsCount: number
  status: string
  connected: boolean
}

export interface ReceptionDeskStats {
  visitsToday: number
  visitsExpected: number
  visitsCheckedIn: number
  parcelsPending: number
  parcelsNotified: number
  parcelsToday: number
  residentsActive: number
  unitsTotal: number
}

export interface ReceptionDeskPayload {
  building: ReceptionBuilding
  stats: ReceptionDeskStats
  visits: VisitRequest[]
  parcels: ParcelDelivery[]
  recentActivity: SecurityLog[]
}

export const parcelStatusLabel: Record<ParcelStatus, string> = {
  pending: 'En conserjería',
  notified: 'Residente avisado',
  picked_up: 'Retirado',
}
