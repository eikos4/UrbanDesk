export type UserRole = 'platform' | 'building' | 'resident' | 'reception'

export interface AuthPayload {
  userId: string
  email: string
  name: string
  role: UserRole
  buildingId: string | null
  unitId: string | null
  community: string | null
}

export interface AuthUserResponse {
  id: string
  email: string
  name: string
  role: UserRole
  buildingId: string | null
  unitId: string | null
  community: string | null
}
