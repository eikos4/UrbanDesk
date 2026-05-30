export type UserRole = 'platform' | 'building' | 'resident' | 'reception'

export interface AuthUser {
  id: string
  email: string
  name: string
  role: UserRole
  community?: string | null
  buildingId?: string | null
  unitId?: string | null
}

export function getHomeRouteForRole(role: UserRole): string {
  return role === 'platform' ? '/app/platform' : '/app'
}
