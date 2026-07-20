import { Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import { ModalPortal } from '../ui/ModalPortal'
import type { VisitFormData } from '../../types/security'
import type { Resident } from '../../types/residents'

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

interface VisitFormModalProps {
  open: boolean
  isAdmin: boolean
  residents: Resident[]
  onClose: () => void
  onSaved: () => void
  onCreated?: (visit: import('../../types/security').VisitRequest) => void
}

export function VisitFormModal({
  open,
  isAdmin,
  residents,
  onClose,
  onSaved,
  onCreated,
}: VisitFormModalProps) {
  const [form, setForm] = useState<VisitFormData>(emptyForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setForm(emptyForm())
      setError('')
    }
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const visit = await api.security.visits.create({
        ...form,
        expectedAt: new Date(form.expectedAt).toISOString(),
      })
      onCreated?.(visit)
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al registrar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ModalPortal open={open}>
      <div
        className="fixed inset-0 z-[200] flex flex-col justify-end sm:justify-center sm:p-4 sm:items-center"
        role="dialog"
        aria-modal="true"
        aria-labelledby="visit-form-title"
      >
        <div className="absolute inset-0 bg-black/55" onClick={onClose} aria-hidden />
        <div className="relative z-[1] w-full sm:max-w-md max-h-[92dvh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-white dark:bg-[#363a42] shadow-2xl border border-domo-cobalt/15">
          <div className="flex items-center justify-between px-4 py-3 border-b border-domo-deepblue/10 shrink-0">
            <h2 id="visit-form-title" className="text-lg font-bold text-domo-deepblue dark:text-domo-softwhite">
              Registrar visita
            </h2>
            <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-domo-cobalt/10">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="overflow-y-auto overscroll-contain p-4 space-y-3">
            {error && (
              <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
            )}
            <label className="block">
              <span className="text-xs font-bold uppercase">Nombre visitante</span>
              <input
                required
                value={form.visitorName}
                onChange={(e) => setForm({ ...form, visitorName: e.target.value })}
                className="mt-1 w-full px-3 py-3 rounded-xl border border-domo-deepblue/10 bg-white dark:bg-white/5 outline-none focus:border-domo-cobalt text-base"
              />
            </label>
            {isAdmin && (
              <label className="block">
                <span className="text-xs font-bold uppercase">Anfitrión</span>
                <select
                  value={form.hostResidentId}
                  onChange={(e) => setForm({ ...form, hostResidentId: e.target.value })}
                  className="mt-1 w-full px-3 py-3 rounded-xl border border-domo-deepblue/10 bg-white dark:bg-white/5 outline-none focus:border-domo-cobalt"
                >
                  <option value="">Sin asignar</option>
                  {residents.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                      {r.unitNumber ? ` — ${r.unitNumber}` : ''}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-bold uppercase">RUT / ID</span>
                <input
                  value={form.documentId}
                  onChange={(e) => setForm({ ...form, documentId: e.target.value })}
                  className="mt-1 w-full px-3 py-3 rounded-xl border border-domo-deepblue/10 bg-white dark:bg-white/5 outline-none focus:border-domo-cobalt"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold uppercase">Patente</span>
                <input
                  value={form.vehiclePlate}
                  onChange={(e) => setForm({ ...form, vehiclePlate: e.target.value })}
                  className="mt-1 w-full px-3 py-3 rounded-xl border border-domo-deepblue/10 bg-white dark:bg-white/5 outline-none focus:border-domo-cobalt"
                />
              </label>
            </div>
            <label className="block">
              <span className="text-xs font-bold uppercase">Fecha y hora</span>
              <input
                type="datetime-local"
                required
                value={form.expectedAt}
                onChange={(e) => setForm({ ...form, expectedAt: e.target.value })}
                className="mt-1 w-full px-3 py-3 rounded-xl border border-domo-deepblue/10 bg-white dark:bg-white/5 outline-none focus:border-domo-cobalt"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase">Notas</span>
              <input
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="mt-1 w-full px-3 py-3 rounded-xl border border-domo-deepblue/10 bg-white dark:bg-white/5 outline-none focus:border-domo-cobalt"
              />
            </label>
            <div className="flex gap-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
              <button type="button" onClick={onClose} className="flex-1 py-3.5 rounded-xl border font-semibold">
                Cancelar
              </button>
              <button type="submit" disabled={loading} className="flex-1 btn-primary py-3.5 justify-center">
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Registrar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </ModalPortal>
  )
}
