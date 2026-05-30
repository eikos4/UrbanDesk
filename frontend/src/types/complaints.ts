import type { TicketAttachment, TicketEvent, TicketStatus } from './maintenance'

export type TicketKind = 'complaint' | 'suggestion' | 'praise'
export type ComplaintCategory =
  | 'noise'
  | 'neighbor'
  | 'common_areas'
  | 'administration'
  | 'security'
  | 'parking'
  | 'cleaning'
  | 'fees'
  | 'other'

export interface Complaint {
  id: string
  referenceCode: string
  ticketKind: TicketKind
  title: string
  description: string
  complaintCategory: ComplaintCategory | null
  priority: string
  status: TicketStatus
  areaType: string
  locationDetail: string
  unitNumber: string | null
  reporterName: string | null
  adminResponse: string
  dueAt: string | null
  slaBreached: boolean
  slaWarning: boolean
  slaPercentElapsed: number
  attachmentCount: number
  createdAt: string
  updatedAt: string
  resolvedAt: string | null
}

export interface ComplaintStats {
  total: number
  open: number
  inProgress: number
  resolved: number
  suggestions: number
}

export interface ComplaintFormData {
  ticketKind?: TicketKind
  title: string
  description?: string
  complaintCategory: ComplaintCategory
  areaType?: 'unit' | 'common'
  locationDetail?: string
}

export const complaintCategoryLabel: Record<ComplaintCategory, string> = {
  noise: 'Ruidos y horarios',
  neighbor: 'Convivencia / vecino',
  common_areas: 'Áreas comunes',
  administration: 'Administración',
  security: 'Seguridad',
  parking: 'Estacionamiento',
  cleaning: 'Limpieza',
  fees: 'Gastos comunes',
  other: 'Otro',
}

export const ticketKindLabel: Record<TicketKind, string> = {
  complaint: 'Reclamo',
  suggestion: 'Sugerencia',
  praise: 'Felicitación',
}

export const complaintStatusLabel: Record<TicketStatus, string> = {
  open: 'Recibido',
  in_progress: 'En revisión',
  waiting_vendor: 'En gestión',
  resolved: 'Resuelto',
  closed: 'Cerrado',
  cancelled: 'Cancelado',
}

export type { TicketAttachment, TicketEvent }
