import type { Announcement } from './community.js'
import type { BuildingDocument, ExpenseCharge, Reservation } from './administration.js'
import type { MarketplaceListing } from './marketplace.js'
import type { ParcelDelivery } from './reception.js'
import type { VisitRequest } from './security.js'
import type { Complaint } from './complaints.js'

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
  documents: BuildingDocument[]
  complaints: Complaint[]
}
