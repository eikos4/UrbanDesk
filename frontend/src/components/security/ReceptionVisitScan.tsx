import { Loader2, QrCode, Search, UserCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { VisitRequest } from '../../types/security'
import { visitStatusLabel } from '../../types/security'

function extractToken(raw: string): string {
  const trimmed = raw.trim()
  try {
    const url = new URL(trimmed)
    const fromQuery = url.searchParams.get('token')
    if (fromQuery) return fromQuery
  } catch {
    /* not a url */
  }
  if (trimmed.includes('token=')) {
    const part = trimmed.split('token=')[1]
    return part?.split('&')[0] ?? trimmed
  }
  return trimmed
}

export function ReceptionVisitScan({
  onCheckedIn,
  initialToken,
}: {
  onCheckedIn?: () => void
  initialToken?: string
}) {
  const [query, setQuery] = useState(initialToken ?? '')
  const [visit, setVisit] = useState<VisitRequest | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [checkingIn, setCheckingIn] = useState(false)

  useEffect(() => {
    if (initialToken) setQuery(initialToken)
  }, [initialToken])

  const lookup = async () => {
    const token = extractToken(query)
    if (!token) return
    setLoading(true)
    setError('')
    setVisit(null)
    try {
      const v = await api.security.visits.byToken(token)
      setVisit(v)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se encontró la visita')
    } finally {
      setLoading(false)
    }
  }

  const checkIn = async () => {
    const token = extractToken(query)
    if (!token) return
    setCheckingIn(true)
    setError('')
    try {
      const v = await api.security.visits.checkInByToken(token)
      setVisit(v)
      onCheckedIn?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar ingreso')
    } finally {
      setCheckingIn(false)
    }
  }

  return (
    <div className="glass-panel p-5 space-y-4">
      <div className="flex items-center gap-2">
        <QrCode className="w-5 h-5 text-domo-cobalt" />
        <h3 className="font-bold text-domo-deepblue">Escanear / buscar visita</h3>
      </div>
      <p className="text-sm text-domo-deepblue/55">
        Pega el código QR, enlace o token que envió el residente.
      </p>
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-domo-cobalt/50" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && lookup()}
            placeholder="Código o enlace de visita..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
          />
        </div>
        <button type="button" onClick={lookup} disabled={loading} className="btn-primary text-sm px-5 py-2.5">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Buscar'}
        </button>
      </div>
      {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
      {visit && (
        <div className="rounded-xl border border-domo-cobalt/15 bg-domo-cobalt/[0.04] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="font-bold text-domo-deepblue">{visit.visitorName}</p>
            <p className="text-sm text-domo-deepblue/60">
              {visitStatusLabel[visit.status]}
              {visit.unitNumber ? ` · Depto ${visit.unitNumber}` : ''}
            </p>
            <p className="text-xs text-domo-deepblue/50 mt-1">
              Esperada:{' '}
              {new Date(visit.expectedAt).toLocaleString('es-CL', {
                dateStyle: 'short',
                timeStyle: 'short',
              })}
            </p>
          </div>
          {visit.status === 'expected' && (
            <button
              type="button"
              onClick={checkIn}
              disabled={checkingIn}
              className="btn-primary text-sm px-4 py-2.5 gap-2 shrink-0"
            >
              {checkingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <UserCheck className="w-4 h-4" />
              )}
              Registrar ingreso
            </button>
          )}
        </div>
      )}
    </div>
  )
}
