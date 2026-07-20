import { ArrowLeft, Check, Link2, Loader2, MessageCircle, QrCode } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../../lib/api'
import { buildVisitPassUrl } from '../../lib/visitPassUrl'
import type { VisitFormData, VisitRequest } from '../../types/security'
import { visitStatusLabel } from '../../types/security'

const emptyForm = (): VisitFormData => {
  const d = new Date()
  d.setHours(d.getHours() + 2, 0, 0, 0)
  return {
    visitorName: '',
    documentId: '',
    vehiclePlate: '',
    expectedAt: d.toISOString().slice(0, 16),
    notes: '',
    hostResidentId: '',
  }
}

export function RegisterVisitPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [visit, setVisit] = useState<VisitRequest | null>(null)
  const [copied, setCopied] = useState(false)

  const passUrl = visit?.qrToken ? buildVisitPassUrl(visit.qrToken) : ''

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const created = await api.security.visits.create({
        ...form,
        expectedAt: new Date(form.expectedAt).toISOString(),
      })
      setVisit(created)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al registrar')
    } finally {
      setLoading(false)
    }
  }

  const copyLink = async () => {
    if (!passUrl) return
    try {
      await navigator.clipboard.writeText(passUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      /* ignore */
    }
  }

  const shareWhatsApp = () => {
    if (!visit || !passUrl) return
    const text = `Pase de visita — ${visit.visitorName}. Presenta este enlace en recepción: ${passUrl}`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="min-h-[100dvh] flex flex-col bg-domo-softwhite dark:bg-domo-graphite">
      <header className="sticky top-0 z-10 flex items-center gap-3 px-4 py-3 border-b border-domo-deepblue/10 bg-white/95 dark:bg-domo-graphite/95 backdrop-blur-md">
        <button
          type="button"
          onClick={() => navigate('/app')}
          className="p-2 -ml-1 rounded-xl hover:bg-domo-cobalt/10"
          aria-label="Volver"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">
            {visit ? 'Paso 2 de 2' : 'Paso 1 de 2'}
          </p>
          <h1 className="text-lg font-bold text-domo-deepblue dark:text-domo-softwhite truncate">
            {visit ? 'Compartir pase' : 'Registrar visita'}
          </h1>
        </div>
      </header>

      <main className="flex-1 px-4 py-5 max-w-lg mx-auto w-full pb-8">
        {!visit ? (
          <form onSubmit={submit} className="space-y-4">
            <p className="text-sm text-domo-deepblue/60 dark:text-domo-softwhite/60">
              Completa los datos del visitante. Luego podrás enviar un enlace temporal por WhatsApp.
            </p>
            {error && (
              <p className="text-sm text-red-600 bg-red-50 dark:bg-red-950/40 px-3 py-2 rounded-xl">{error}</p>
            )}
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue dark:text-domo-softwhite uppercase">
                Nombre visitante
              </span>
              <input
                required
                autoFocus
                value={form.visitorName}
                onChange={(e) => setForm({ ...form, visitorName: e.target.value })}
                className="mt-1.5 w-full px-4 py-3.5 rounded-xl border border-domo-deepblue/15 bg-white dark:bg-white/5 text-base outline-none focus:border-domo-cobalt focus:ring-2 focus:ring-domo-cobalt/20"
                placeholder="Ej. Juan Pérez"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase">RUT / documento (opcional)</span>
              <input
                value={form.documentId}
                onChange={(e) => setForm({ ...form, documentId: e.target.value })}
                className="mt-1.5 w-full px-4 py-3.5 rounded-xl border border-domo-deepblue/15 bg-white dark:bg-white/5 text-base outline-none focus:border-domo-cobalt"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase">Patente (opcional)</span>
              <input
                value={form.vehiclePlate}
                onChange={(e) => setForm({ ...form, vehiclePlate: e.target.value })}
                className="mt-1.5 w-full px-4 py-3.5 rounded-xl border border-domo-deepblue/15 bg-white dark:bg-white/5 text-base outline-none focus:border-domo-cobalt"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase">Fecha y hora esperada</span>
              <input
                type="datetime-local"
                required
                value={form.expectedAt}
                onChange={(e) => setForm({ ...form, expectedAt: e.target.value })}
                className="mt-1.5 w-full px-4 py-3.5 rounded-xl border border-domo-deepblue/15 bg-white dark:bg-white/5 text-base outline-none focus:border-domo-cobalt"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase">Notas (opcional)</span>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="mt-1.5 w-full px-4 py-3 rounded-xl border border-domo-deepblue/15 bg-white dark:bg-white/5 text-base outline-none focus:border-domo-cobalt resize-none"
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-4 text-base mt-2 justify-center"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Continuar y generar enlace'}
            </button>
          </form>
        ) : (
          <div className="space-y-5">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <p className="font-bold text-emerald-800 dark:text-emerald-200">Visita registrada</p>
              <p className="text-sm text-domo-deepblue/70 mt-1">
                {visit.visitorName} · {visitStatusLabel[visit.status]}
              </p>
            </div>

            {passUrl ? (
              <>
                <label className="block">
                  <span className="text-xs font-bold uppercase">Enlace temporal</span>
                  <textarea
                    readOnly
                    rows={3}
                    value={passUrl}
                    className="mt-1.5 w-full px-3 py-3 rounded-xl border border-domo-deepblue/15 bg-white text-sm leading-snug"
                    onFocus={(e) => e.target.select()}
                  />
                </label>
                <button
                  type="button"
                  onClick={copyLink}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-domo-cobalt text-white font-semibold"
                >
                  {copied ? <Check className="w-5 h-5" /> : <Link2 className="w-5 h-5" />}
                  {copied ? 'Enlace copiado' : 'Copiar enlace'}
                </button>
                <button
                  type="button"
                  onClick={shareWhatsApp}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#25D366] text-white font-semibold"
                >
                  <MessageCircle className="w-5 h-5" />
                  Enviar por WhatsApp
                </button>
                <div className="flex flex-col items-center pt-2">
                  <p className="text-xs text-domo-deepblue/45 flex items-center gap-1 mb-2">
                    <QrCode className="w-3.5 h-3.5" /> QR en recepción
                  </p>
                  <QRCodeSVG value={passUrl} size={180} level="M" includeMargin />
                </div>
              </>
            ) : (
              <p className="text-sm text-amber-800 bg-amber-50 p-3 rounded-xl">
                Reinicia el backend para generar enlaces QR (migración sprint17).
              </p>
            )}

            <Link to="/app" className="block text-center py-3 text-sm font-semibold text-domo-cobalt">
              Volver a Mi hogar
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}
