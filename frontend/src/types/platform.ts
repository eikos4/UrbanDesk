export type BuildingPlan = 'resident' | 'smart' | 'enterprise'
export type BuildingStatus = 'active' | 'trial' | 'suspended'

export interface PlatformStats {
  totalBuildings: number
  activeBuildings: number
  totalResidents: number
  totalUnits: number
  openTickets: number
  criticalAlerts: number
  monthlyRevenue: number
  marketplaceTransactions: number
}

export interface Building {
  id: string
  name: string
  address: string
  city: string
  units: number
  residents: number
  plan: BuildingPlan
  status: BuildingStatus
  modules: string[]
  adminEmail: string
  createdAt: string
}

export interface PlatformBuildingMetrics {
  building: Building
  residents: number
  units: number
  openTickets: number
  visitsToday: number
  pendingCharges: number
  openComplaints: number
  marketplaceItems: number
  automationDevices: number
}

export interface PlatformActivity {
  id: string
  type: 'building' | 'user' | 'alert' | 'payment'
  message: string
  time: string
}

export interface BuildingFormData {
  name: string
  address: string
  city: string
  units: number
  plan: BuildingPlan
  status: BuildingStatus
  adminEmail: string
  modules: string[]
  adminName?: string
  adminPassword?: string
}

export interface PlatformUser {
  id: string
  email: string
  name: string
  role: 'platform' | 'building'
  active: boolean
  buildingId: string | null
  buildingName: string | null
  createdAt: string
}

export interface PlanDefinition {
  id: BuildingPlan
  name: string
  maxUnits: number
  maxIot: number
  monthlyPrice: number | null
  defaultModules: string[]
}

export interface ModuleDefinition {
  id: string
  name: string
  description: string
}

export interface PlatformPlansResponse {
  modules: ModuleDefinition[]
  plans: PlanDefinition[]
}
