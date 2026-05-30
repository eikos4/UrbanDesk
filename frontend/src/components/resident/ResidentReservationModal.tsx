import { Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { Amenity } from '../../types/administration'
import type { ReservationFormData } from '../../types/administration'

const emptyForm = (): ReservationFormData => {
  const start = new Date()
  start.setDate(start.getDate() + 1)
  start.setHours(18, 0, 0, 0)
  const end = new Date(start)
  end.setHours(22, 0, 0, 0)
  return {
    amenityId: '',
    residentId: '',
    startsAt: start.toISOString().slice(0, 16),
    endsAt: end.toISOString().slice(0, 16),
    notes: '',
  }
}

interface ResidentReservationModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
}

export function ResidentReservationModal({ open, onClose, onSaved }: ResidentReservationModalProps) {
  const [amenities, setAmenities] = useState<Amenity[]>([])
  const [form, setForm] = useState<ReservationFormData>(emptyForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setForm(emptyForm())
      setError('')
      api.resident.amenities().then(setAmenities).catch(() => {})
    }
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.resident.reservations.create({
        amenityId: form.amenityId,
        residentId: '',
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: new Date(form.endsAt).toISOString(),
        notes: form.notes,
      })
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al reservar')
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
          <h2 className="text-lg font-bold text-domo-deepblue dark:text-domo-softwhite">Nueva reserva</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-xs font-bold uppercase text-domo-deepblue dark:text-domo-softwhite">Espacio</span>
            <select
              required
              value={form.amenityId}
              onChange={(e) => setForm({ ...form, amenityId: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/15 bg-transparent text-sm"
            >
              <option value="">Seleccionar...</option>
              {amenities.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-bold uppercase text-domo-deepblue dark:text-domo-softwhite">Inicio</span>
              <input
                type="datetime-local"
                required
                value={form.startsAt}
                onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/15 bg-transparent text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase text-domo-deepblue dark:text-domo-softwhite">Fin</span>
              <input
                type="datetime-local"
                required
                value={form.endsAt}
                onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/15 bg-transparent text-sm"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-bold uppercase text-domo-deepblue dark:text-domo-softwhite">Notas</span>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Opcional"
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/15 bg-transparent text-sm"
            />
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-domo-cobalt text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Solicitar reserva'}
          </button>
        </form>
      </div>
    </div>
  )
}
