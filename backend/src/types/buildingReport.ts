import type { AdministrationStats } from './administration.js'
import type { AutomationStats } from './automation.js'
import type { CommunityStats } from './community.js'
import type { ComplaintStats } from './complaints.js'
import type { MarketplaceStats } from './marketplace.js'
import type { MaintenanceStats } from './maintenance.js'
import type { ParkingDeskStats } from './parking.js'
import type { ReceptionDeskStats } from './reception.js'
import type { SecurityStats } from './security.js'
import type { ResidentsStats } from './residents.js'
import type { VendorStats } from './maintenance.js'

export interface BuildingReportBuilding {
  name: string
  address: string
  city: string
  unitsCount: number
}

export interface BuildingReportModule {
  id: string
  name: string
  status: string
}

export interface BuildingReportTicketRow {
  id: string
  code: string
  title: string
  status: string
  priority?: string
  category?: string
  kind?: string
  unitNumber?: string | null
  createdAt: string
}

export interface BuildingReportVisitRow {
  visitorName: string
  status: string
  unitNumber: string | null
  hostName: string | null
  expectedAt: string
}

export interface BuildingReportParcelRow {
  carrier: string
  description: string
  status: string
  residentName: string
  unitNumber: string | null
}

export interface BuildingReportActivityRow {
  message: string
  actorName: string
  createdAt: string
}

export interface BuildingReportPayload {
  generatedAt: string
  generatedBy: string
  building: BuildingReportBuilding
  modules: BuildingReportModule[]
  residents: ResidentsStats
  reception: ReceptionDeskStats
  security: SecurityStats
  parking: ParkingDeskStats | null
  maintenance: MaintenanceStats | null
  maintenanceOpen: BuildingReportTicketRow[]
  complaints: ComplaintStats | null
  complaintsOpen: BuildingReportTicketRow[]
  administration: AdministrationStats | null
  community: CommunityStats | null
  marketplace: MarketplaceStats | null
  automation: AutomationStats | null
  vendors: VendorStats | null
  visits: BuildingReportVisitRow[]
  parcels: BuildingReportParcelRow[]
  recentActivity: BuildingReportActivityRow[]
}
