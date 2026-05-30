import type { UserRole } from '../types/auth.js'

export function isBuildingStaff(role: UserRole): boolean {
  return role === 'building' || role === 'reception'
}
