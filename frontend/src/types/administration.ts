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

export interface ExpensePeriodFormData {
  label: string
  periodMonth: string
  dueDate: string
  amountPerUnit: number
  notes: string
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

export interface ReservationFormData {
  amenityId: string
  residentId: string
  startsAt: string
  endsAt: string
  notes: string
}

export interface BuildingDocument {
  id: string
  title: string
  category: string
  url: string
  createdAt: string
}

export interface DocumentFormData {
  title: string
  category: string
  url: string
  description?: string
  bodyText?: string
  requiresSignature?: boolean
  signatureKind?: 'acknowledgment' | 'signature' | null
}

export function formatCLP(amount: number): string {
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(amount)
}
