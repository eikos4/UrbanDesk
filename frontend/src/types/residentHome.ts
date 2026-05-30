import type { Announcement } from './community'
import type { ExpenseCharge, Reservation } from './administration'
import type { ResidentBuildingDocument } from './documentSignatures'
import type { MarketplaceListing } from './marketplace'
import type { ParcelDelivery } from './reception'
import type { VisitRequest } from './security'
import type { Complaint } from './complaints'

export interface ResidentExpenseCharge extends ExpenseCharge {
  periodLabel: string
  dueDate: string
  periodMonth: string
}

export interface ResidentNotification {
  id: string
  kind: string
  title: string
  message: string
  refId: string | null
  read: boolean
  createdAt: string
}

export interface ResidentHomeBuilding {
  id: string
  name: string
  address: string
  city: string
  unitNumber: string | null
}

export interface ResidentHomeStats {
  parcelsWaiting: number
  visitsExpected: number
  visitsInBuilding: number
  unreadNotifications: number
  marketplaceActive: number
  announcementsCount: number
  pendingPayments: number
  pendingPaymentsAmount: number
  upcomingReservations: number
  documentsCount: number
  openComplaints: number
}

export interface ResidentHomePayload {
  building: ResidentHomeBuilding
  stats: ResidentHomeStats
  notifications: ResidentNotification[]
  parcels: ParcelDelivery[]
  visits: VisitRequest[]
  announcements: Announcement[]
  marketplace: MarketplaceListing[]
  charges: ResidentExpenseCharge[]
  reservations: Reservation[]
  documents: ResidentBuildingDocument[]
  complaints: Complaint[]
}
