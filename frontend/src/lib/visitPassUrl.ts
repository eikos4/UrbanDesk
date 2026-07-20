/** URL pública para que el visitante muestre el QR en recepción (sin login). */
export function buildVisitPassUrl(token: string): string {
  const base = typeof window !== 'undefined' ? window.location.origin : ''
  return `${base}/pase?token=${encodeURIComponent(token)}`
}
