export type ExpenseChargeStatus = 'pending' | 'paid' | 'overdue'
export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled'

export interface AdministrationStats {
  pendingCharges: number
  paidCharges: number
  totalChargesAmount: number
  pendingReservations: number
  documentsCount: number
}

export interface ExpensePeriod {
  id: string
  label: string
  periodMonth: string
  dueDate: string
  amountPerUnit: number
  notes: string
  chargesTotal: number
  chargesPaid: number
  createdAt: string
}

export interface ExpenseCharge {
  id: string
  periodId: string
  unitId: string
  unitNumber: string
  amount: number
  status: ExpenseChargeStatus
  paidAt: string | null
}

export interface CreateExpensePeriodInput {
  label: string
  periodMonth: string
  dueDate: string
  amountPerUnit: number
  notes?: string
}

export interface Amenity {
  id: string
  name: string
  kind: string
  active: boolean
}

export interface Reservation {
  id: string
  amenityId: string
  amenityName: string
  residentId: string | null
  residentName: string | null
  unitNumber: string | null
  startsAt: string
  endsAt: string
  status: ReservationStatus
  notes: string
  createdAt: string
}

export interface CreateReservationInput {
  amenityId: string
  residentId?: string | null
  startsAt: string
  endsAt: string
  notes?: string
}

export interface UpdateReservationInput {
  status?: ReservationStatus
  notes?: string
}

export interface BuildingDocument {
  id: string
  title: string
  category: string
  url: string
  createdAt: string
}

export interface CreateDocumentInput {
  title: string
  category: string
  url?: string
}
