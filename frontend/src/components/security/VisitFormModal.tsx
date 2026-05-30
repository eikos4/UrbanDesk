import { Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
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
}

export function VisitFormModal({
  open,
  isAdmin,
  residents,
  onClose,
  onSaved,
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
      await api.security.visits.create({
        ...form,
        expectedAt: new Date(form.expectedAt).toISOString(),
      })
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl modal-panel shadow-2xl border border-domo-cobalt/15">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-bold text-domo-deepblue">Registrar visita</h2>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-domo-cobalt/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
          )}
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Nombre visitante</span>
            <input
              required
              value={form.visitorName}
              onChange={(e) => setForm({ ...form, visitorName: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          {isAdmin && (
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Anfitrión</span>
              <select
                value={form.hostResidentId}
                onChange={(e) => setForm({ ...form, hostResidentId: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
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
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">RUT / ID</span>
              <input
                value={form.documentId}
                onChange={(e) => setForm({ ...form, documentId: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Patente</span>
              <input
                value={form.vehiclePlate}
                onChange={(e) => setForm({ ...form, vehiclePlate: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Fecha y hora esperada</span>
            <input
              type="datetime-local"
              required
              value={form.expectedAt}
              onChange={(e) => setForm({ ...form, expectedAt: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Notas</span>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border font-semibold">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary py-3 justify-center">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Registrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
