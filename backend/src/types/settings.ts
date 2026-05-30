import type { UserRole } from './auth.js'

export interface UserPreferences {
  notifyParcels: boolean
  notifyVisits: boolean
  notifyCommunity: boolean
  notifyPolls: boolean
  emailDigest: boolean
  language: 'es' | 'en'
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  notifyParcels: true,
  notifyVisits: true,
  notifyCommunity: true,
  notifyPolls: true,
  emailDigest: false,
  language: 'es',
}

export interface SettingsBuildingInfo {
  id: string
  name: string
  address: string
  city: string
  plan: string
  status: string
  unitsCount: number
  residentsCount: number
  modules: string[]
  adminEmail: string
}

export interface SettingsUnitInfo {
  number: string
  floor: number | null
}

export interface SettingsProfile {
  id: string
  email: string
  name: string
  role: UserRole
  phone: string
  emergencyContact: string
  vehiclePlate: string
  community: string | null
  buildingId: string | null
  unitId: string | null
  building: SettingsBuildingInfo | null
  unit: SettingsUnitInfo | null
  preferences: UserPreferences
}

export interface UpdateProfileInput {
  name?: string
  phone?: string
  emergencyContact?: string
  vehiclePlate?: string
}

export interface UpdateBuildingSettingsInput {
  name?: string
  address?: string
  city?: string
}

export interface UpdatePasswordInput {
  currentPassword: string
  newPassword: string
}

export interface UpdatePreferencesInput {
  notifyParcels?: boolean
  notifyVisits?: boolean
  notifyCommunity?: boolean
  notifyPolls?: boolean
  emailDigest?: boolean
  language?: 'es' | 'en'
}
