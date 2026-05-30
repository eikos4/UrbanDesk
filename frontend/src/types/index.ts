export interface DashboardStats {
  residents: number
  units: number
  openTickets: number
  securityAlerts: number
  marketplaceItems: number
  automationDevices: number
}

export interface ModuleInfo {
  id: string
  name: string
  description: string
  status: 'active' | 'beta' | 'coming_soon'
}

export interface ApiHealth {
  status: string
  service: string
  version: string
  modules: string[]
}
