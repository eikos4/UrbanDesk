import type { TicketAttachment, TicketEvent, TicketPriority, TicketStatus } from './maintenance.js'

export type TicketKind = 'maintenance' | 'complaint' | 'suggestion' | 'praise'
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
  referenceCode: string | null
  ticketKind: TicketKind
  title: string
  description: string
  complaintCategory: ComplaintCategory | null
  priority: TicketPriority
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

export interface CreateComplaintInput {
  ticketKind?: TicketKind
  title: string
  description?: string
  complaintCategory: ComplaintCategory
  areaType?: 'unit' | 'common'
  locationDetail?: string
  priority?: TicketPriority
}

export interface UpdateComplaintInput {
  status?: TicketStatus
  adminResponse?: string
}

export type { TicketAttachment, TicketEvent }
