import type { TicketPriority } from '../types/maintenance.js'

export const DEFAULT_SLA_HOURS: Record<TicketPriority, number> = {
  urgent: 8,
  high: 24,
  medium: 72,
  low: 168,
}

export const DEFAULT_SLA_WARNING_PERCENT = 80

export const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024
export const MAX_ATTACHMENTS_PER_TICKET = 6
