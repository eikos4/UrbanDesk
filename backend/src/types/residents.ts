export interface Unit {
  id: string
  buildingId: string
  number: string
  floor: number | null
  residentCount: number
}

export interface Resident {
  id: string
  email: string
  name: string
  phone: string
  emergencyContact: string
  vehiclePlate: string
  active: boolean
  unitId: string | null
  unitNumber: string | null
  unitFloor: number | null
  createdAt: string
}

export interface ResidentsStats {
  total: number
  active: number
  inactive: number
  unitsAssigned: number
  unitsTotal: number
}

export interface CreateResidentInput {
  email: string
  name: string
  password?: string
  phone?: string
  emergencyContact?: string
  vehiclePlate?: string
  unitId?: string | null
}

export interface UpdateResidentInput {
  name?: string
  email?: string
  phone?: string
  emergencyContact?: string
  vehiclePlate?: string
  unitId?: string | null
  active?: boolean
  password?: string
}

export interface CreateUnitInput {
  number: string
  floor?: number | null
}
