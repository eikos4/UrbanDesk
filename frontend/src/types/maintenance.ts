export type VendorCategory =
  | 'elevator'
  | 'plumbing'
  | 'electrical'
  | 'cleaning'
  | 'security'
  | 'hvac'
  | 'garden'
  | 'other'

export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent'
export type TicketStatus =
  | 'open'
  | 'in_progress'
  | 'waiting_vendor'
  | 'resolved'
  | 'closed'
  | 'cancelled'
export type TicketArea = 'unit' | 'common'

export interface Vendor {
  id: string
  name: string
  category: VendorCategory
  contactName: string
  phone: string
  email: string
  notes: string
  active: boolean
  openTicketsCount?: number
  createdAt: string
}

export interface MaintenanceTicket {
  id: string
  title: string
  description: string
  category: VendorCategory
  priority: TicketPriority
  status: TicketStatus
  areaType: TicketArea
  locationDetail: string
  internalNotes: string
  reporterId: string | null
  reporterName: string | null
  unitId: string | null
  unitNumber: string | null
  vendorId: string | null
  vendorName: string | null
  assignedTo: string | null
  assignedToName: string | null
  resolvedAt: string | null
  closedAt: string | null
  dueAt: string | null
  slaWarningAt: string | null
  slaBreached: boolean
  slaWarning: boolean
  slaPercentElapsed: number
  attachmentCount: number
  createdAt: string
  updatedAt: string
}

export interface TicketAttachment {
  id: string
  ticketId: string
  fileName: string
  mimeType: string
  sizeBytes: number
  uploadedByName: string
  createdAt: string
  contentBase64?: string
}

export interface SlaConfig {
  buildingId: string
  hoursLow: number
  hoursMedium: number
  hoursHigh: number
  hoursUrgent: number
  warningPercent: number
}

export interface SlaAlertTicket {
  id: string
  title: string
  priority: TicketPriority
  status: TicketStatus
  dueAt: string
  slaBreached: boolean
  slaWarning: boolean
  unitNumber: string | null
}

export interface TicketEvent {
  id: string
  ticketId: string
  eventType: string
  message: string
  actorName: string
  createdAt: string
}

export interface MaintenanceStats {
  open: number
  inProgress: number
  waitingVendor: number
  resolvedThisMonth: number
  urgentOpen: number
  slaOverdue: number
  slaWarning: number
  byCategory: { category: VendorCategory; count: number }[]
  slaAlerts: SlaAlertTicket[]
}

export interface VendorStats {
  total: number
  active: number
  byCategory: { category: VendorCategory; count: number }[]
}

export interface TicketFormData {
  title: string
  description?: string
  category?: VendorCategory
  priority?: TicketPriority
  areaType?: TicketArea
  locationDetail?: string
  unitId?: string | null
  vendorId?: string | null
}

export interface UpdateSlaConfigInput {
  hoursLow?: number
  hoursMedium?: number
  hoursHigh?: number
  hoursUrgent?: number
  warningPercent?: number
}

export interface VendorFormData {
  name: string
  category: VendorCategory
  contactName?: string
  phone?: string
  email?: string
  notes?: string
  active?: boolean
}

export const categoryLabel: Record<VendorCategory, string> = {
  elevator: 'Ascensor',
  plumbing: 'Plomería',
  electrical: 'Electricidad',
  cleaning: 'Limpieza',
  security: 'Seguridad',
  hvac: 'Clima / HVAC',
  garden: 'Jardinería',
  other: 'Otro',
}

export const priorityLabel: Record<TicketPriority, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  urgent: 'Urgente',
}

export const statusLabel: Record<TicketStatus, string> = {
  open: 'Abierto',
  in_progress: 'En curso',
  waiting_vendor: 'Esperando proveedor',
  resolved: 'Resuelto',
  closed: 'Cerrado',
  cancelled: 'Cancelado',
}

export const areaLabel: Record<TicketArea, string> = {
  unit: 'Mi unidad',
  common: 'Área común',
}
