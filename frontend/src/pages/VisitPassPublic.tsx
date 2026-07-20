import { Loader2, ShieldCheck } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { AppLayout } from '../layouts/AppLayout'
import { api } from '../lib/api'
import { buildVisitPassUrl } from '../lib/visitPassUrl'
import type { PublicVisitPass } from '../types/security'
import { visitStatusLabel } from '../types/security'

export function VisitPassPublicPage() {
  const [params] = useSearchParams()
  const token = params.get('token')?.trim() ?? ''
  const [pass, setPass] = useState<PublicVisitPass | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(!!token)

  const passUrl = useMemo(() => (token ? buildVisitPassUrl(token) : ''), [token])

  useEffect(() => {
    if (!token) {
      setLoading(false)
      setError('Enlace incompleto. Pide al residente que te reenvíe el pase.')
      return
    }
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const data = await api.security.visits.publicPass(token)
        if (!cancelled) setPass(data)
      } catch (err) {
        if (!cancelled) {
          setPass(null)
          setError(err instanceof Error ? err.message : 'No se pudo cargar el pase')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [token])

  const statusTone =
    pass?.status === 'checked_in'
      ? 'text-emerald-700 bg-emerald-500/15'
      : pass?.expired
        ? 'text-amber-800 bg-amber-500/15'
        : 'text-domo-cobalt bg-domo-cobalt/10'

  return (
    <div className="min-h-[100dvh] flex flex-col bg-domo-softwhite dark:bg-domo-graphite">
      <header className="px-4 py-5 text-center border-b border-domo-deepblue/10 bg-white dark:bg-domo-graphite">
        <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">URBANDESK</p>
        <h1 className="text-xl font-bold text-domo-deepblue dark:text-domo-softwhite mt-1">Pase de visita</h1>
        <p className="text-sm text-domo-deepblue/55 mt-1">Muestra este código en conserjería</p>
      </header>

      <main className="flex-1 flex flex-col items-center px-4 py-6 max-w-md mx-auto w-full">
        {loading && (
          <div className="flex flex-col items-center gap-3 py-16">
            <Loader2 className="w-8 h-8 animate-spin text-domo-cobalt" />
            <p className="text-sm text-domo-deepblue/60">Cargando pase…</p>
          </div>
        )}

        {!loading && error && (
          <p className="text-sm text-red-700 bg-red-50 dark:bg-red-950/40 px-4 py-3 rounded-xl w-full text-center">
            {error}
          </p>
        )}

        {!loading && pass && (
          <div className="w-full space-y-5">
            <div className="rounded-2xl border border-domo-deepblue/10 bg-white dark:bg-white/5 p-4 text-center">
              <p className="text-sm text-domo-deepblue/55">{pass.buildingName}</p>
              <p className="text-2xl font-bold text-domo-deepblue dark:text-domo-softwhite mt-1">{pass.visitorName}</p>
              {pass.unitNumber && (
                <p className="text-sm text-domo-deepblue/60 mt-1">Visita a depto {pass.unitNumber}</p>
              )}
              <p className="text-sm text-domo-deepblue/60 mt-2">
                {new Date(pass.expectedAt).toLocaleString('es-CL', {
                  dateStyle: 'full',
                  timeStyle: 'short',
                })}
              </p>
              <span className={`inline-block mt-3 text-xs font-bold uppercase px-3 py-1 rounded-full ${statusTone}`}>
                {pass.expired ? 'Pase expirado' : visitStatusLabel[pass.status]}
              </span>
            </div>

            {passUrl && !pass.expired && pass.status === 'expected' && (
              <div className="rounded-2xl border-2 border-domo-cobalt/25 bg-white p-5 flex flex-col items-center shadow-sm">
                <ShieldCheck className="w-6 h-6 text-domo-cobalt mb-2" />
                <QRCodeSVG value={passUrl} size={220} level="M" includeMargin />
                <p className="text-xs text-domo-deepblue/45 mt-4 text-center leading-relaxed">
                  Recepción escaneará este QR o usará el enlace del residente para registrar tu ingreso.
                </p>
              </div>
            )}

            {pass.expired && (
              <p className="text-sm text-amber-900 bg-amber-50 p-4 rounded-xl text-center">
                Este enlace ya no es válido. Pide al residente que genere un nuevo pase.
              </p>
            )}

            {pass.status === 'checked_in' && (
              <p className="text-sm text-emerald-800 bg-emerald-50 p-4 rounded-xl text-center">
                Ingreso ya registrado en recepción.
              </p>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

/** Enlaces antiguos /app/reception-scan?token= → pase público; sin token → recepción (login) */
export function ReceptionScanEntry() {
  const [params] = useSearchParams()
  const token = params.get('token')
  if (token) {
    return <Navigate to={`/pase?token=${encodeURIComponent(token)}`} replace />
  }
  return (
    <ProtectedRoute allowedRoles={['building', 'reception']}>
      <AppLayout />
    </ProtectedRoute>
  )
}
