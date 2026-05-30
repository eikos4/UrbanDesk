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

export type TicketKind = 'maintenance' | 'complaint' | 'suggestion' | 'praise'

export interface MaintenanceTicket {
  id: string
  ticketKind?: TicketKind
  complaintCategory?: string | null
  referenceCode?: string
  adminResponse?: string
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

export interface CreateVendorInput {
  name: string
  category: VendorCategory
  contactName?: string
  phone?: string
  email?: string
  notes?: string
  active?: boolean
}

export interface UpdateVendorInput {
  name?: string
  category?: VendorCategory
  contactName?: string
  phone?: string
  email?: string
  notes?: string
  active?: boolean
}

export interface CreateTicketInput {
  title: string
  description?: string
  category?: VendorCategory
  priority?: TicketPriority
  areaType?: TicketArea
  locationDetail?: string
  unitId?: string | null
  vendorId?: string | null
}

export interface UpdateTicketInput {
  title?: string
  description?: string
  category?: VendorCategory
  priority?: TicketPriority
  status?: TicketStatus
  areaType?: TicketArea
  locationDetail?: string
  vendorId?: string | null
  assignedTo?: string | null
  internalNotes?: string
}

export interface AddTicketCommentInput {
  message: string
}

export interface CreateAttachmentInput {
  fileName: string
  mimeType: string
  contentBase64: string
}

export interface UpdateSlaConfigInput {
  hoursLow?: number
  hoursMedium?: number
  hoursHigh?: number
  hoursUrgent?: number
  warningPercent?: number
}
