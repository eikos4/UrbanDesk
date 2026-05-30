export function formatReportDate(iso: string) {
  try {
    return new Date(iso).toLocaleString('es-CL', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export function formatShortDate(iso: string) {
  try {
    return new Date(iso).toLocaleString('es-CL', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return '—'
  }
}

export function formatCLP(n: number) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(n)
}

const visitStatus: Record<string, string> = {
  expected: 'Esperada',
  checked_in: 'En edificio',
  checked_out: 'Salida',
  denied: 'Denegada',
}

const parcelStatus: Record<string, string> = {
  pending: 'En conserjería',
  notified: 'Avisado',
  picked_up: 'Retirado',
}

const ticketStatus: Record<string, string> = {
  open: 'Abierto',
  in_progress: 'En curso',
  waiting_vendor: 'Espera proveedor',
  resolved: 'Resuelto',
  closed: 'Cerrado',
  cancelled: 'Cancelado',
}

export function labelVisitStatus(s: string) {
  return visitStatus[s] ?? s
}

export function labelParcelStatus(s: string) {
  return parcelStatus[s] ?? s
}

export function labelTicketStatus(s: string) {
  return ticketStatus[s] ?? s
}
