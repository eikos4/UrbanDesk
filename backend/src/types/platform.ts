export type BuildingPlan = 'resident' | 'smart' | 'enterprise'
export type BuildingStatus = 'active' | 'trial' | 'suspended'

export interface BuildingInput {
  name: string
  address: string
  city: string
  units: number
  plan: BuildingPlan
  status: BuildingStatus
  adminEmail: string
  modules: string[]
}

export interface CreateBuildingInput extends BuildingInput {
  adminName?: string
  adminPassword?: string
}

export interface PlatformUserRow {
  id: string
  email: string
  name: string
  role: 'platform' | 'building'
  active: boolean
  buildingId: string | null
  buildingName: string | null
  createdAt: string
}

export interface CreatePlatformUserInput {
  email: string
  name: string
  password: string
  role: 'building'
  buildingId: string
}
