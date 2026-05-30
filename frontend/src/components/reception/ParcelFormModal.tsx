import { Loader2, Package, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { ParcelFormData } from '../../types/reception'
import type { Resident } from '../../types/residents'

const emptyForm = (): ParcelFormData => ({
  residentId: '',
  carrier: '',
  description: '',
  trackingCode: '',
})

interface ParcelFormModalProps {
  open: boolean
  residents: Resident[]
  onClose: () => void
  onSaved: () => void
}

export function ParcelFormModal({ open, residents, onClose, onSaved }: ParcelFormModalProps) {
  const [form, setForm] = useState<ParcelFormData>(emptyForm)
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
      await api.reception.parcels.create(form)
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al registrar')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl modal-panel shadow-2xl border border-domo-cobalt/15 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-domo-cobalt" />
            <h2 className="text-lg font-bold text-domo-deepblue dark:text-domo-softwhite">Registrar encargo</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase dark:text-domo-softwhite">
              Residente que recibe
            </span>
            <select
              required
              value={form.residentId}
              onChange={(e) => setForm({ ...form, residentId: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/15 bg-transparent text-sm"
            >
              <option value="">Seleccionar...</option>
              {residents.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} — Depto {r.unitNumber ?? '?'}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase dark:text-domo-softwhite">
              Empresa / courier
            </span>
            <input
              required
              value={form.carrier}
              onChange={(e) => setForm({ ...form, carrier: e.target.value })}
              placeholder="Chilexpress, Amazon, Rappi..."
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/15 bg-transparent text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase dark:text-domo-softwhite">
              Descripción
            </span>
            <input
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Caja mediana, sobre, etc."
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/15 bg-transparent text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase dark:text-domo-softwhite">
              Código seguimiento (opcional)
            </span>
            <input
              value={form.trackingCode}
              onChange={(e) => setForm({ ...form, trackingCode: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/15 bg-transparent text-sm"
            />
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-domo-cobalt text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Registrar y dejar en conserjería'}
          </button>
        </form>
      </div>
    </div>
  )
}
