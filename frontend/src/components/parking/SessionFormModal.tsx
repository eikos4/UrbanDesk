import { Car, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { ParkingSpot, SessionFormData } from '../../types/parking'

interface Props {
  open: boolean
  onClose: () => void
  onSubmit: (data: SessionFormData) => Promise<void>
  visitorSpots?: ParkingSpot[]
  initialPlate?: string
  initialVisitId?: string
}

export function SessionFormModal({
  open,
  onClose,
  onSubmit,
  visitorSpots = [],
  initialPlate = '',
  initialVisitId,
}: Props) {
  const [form, setForm] = useState<SessionFormData>({
    plate: '',
    sessionType: 'visitor',
    autoAssignVisitor: true,
    maxHours: 4,
  })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setForm({
        plate: initialPlate,
        sessionType: 'visitor',
        visitId: initialVisitId,
        autoAssignVisitor: true,
        maxHours: 4,
        driverName: '',
      })
    }
  }, [open, initialPlate, initialVisitId])

  if (!open) return null

  const freeSpots = visitorSpots.filter(
    (s) => s.status === 'available' && !s.activeSessionPlate
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.plate.trim()) return
    setBusy(true)
    try {
      await onSubmit(form)
      onClose()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="glass-panel w-full max-w-md p-6 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg hover:bg-domo-deepblue/10"
          aria-label="Cerrar"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 mb-4">
          <Car className="w-5 h-5 text-domo-cobalt" />
          <h2 className="text-lg font-semibold">Ingreso vehicular</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Patente</label>
            <input
              className="w-full rounded-lg border border-domo-deepblue/20 bg-white/80 dark:bg-domo-deepblue/30 px-3 py-2 uppercase"
              value={form.plate}
              onChange={(e) => setForm({ ...form, plate: e.target.value.toUpperCase() })}
              placeholder="ABCD12"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Conductor / visita</label>
            <input
              className="w-full rounded-lg border border-domo-deepblue/20 bg-white/80 dark:bg-domo-deepblue/30 px-3 py-2"
              value={form.driverName ?? ''}
              onChange={(e) => setForm({ ...form, driverName: e.target.value })}
              placeholder="Nombre opcional"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="autoAssign"
              checked={form.autoAssignVisitor !== false}
              onChange={(e) => setForm({ ...form, autoAssignVisitor: e.target.checked })}
            />
            <label htmlFor="autoAssign" className="text-sm">
              Asignar plaza visita automática ({freeSpots.length} libres)
            </label>
          </div>
          {!form.autoAssignVisitor && (
            <div>
              <label className="block text-sm font-medium mb-1">Plaza manual</label>
              <select
                className="w-full rounded-lg border border-domo-deepblue/20 bg-white/80 dark:bg-domo-deepblue/30 px-3 py-2"
                value={form.spotId ?? ''}
                onChange={(e) => setForm({ ...form, spotId: e.target.value || null })}
              >
                <option value="">Sin plaza</option>
                {freeSpots.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium mb-1">Horas máximas</label>
            <input
              type="number"
              min={1}
              max={24}
              className="w-full rounded-lg border border-domo-deepblue/20 bg-white/80 dark:bg-domo-deepblue/30 px-3 py-2"
              value={form.maxHours ?? 4}
              onChange={(e) => setForm({ ...form, maxHours: Number(e.target.value) })}
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-domo-deepblue/20"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={busy}
              className="flex-1 py-2 rounded-lg bg-domo-cobalt text-white font-medium disabled:opacity-50"
            >
              {busy ? 'Registrando…' : 'Registrar ingreso'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
