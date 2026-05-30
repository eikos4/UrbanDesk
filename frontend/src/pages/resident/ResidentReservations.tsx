import { CalendarDays, Plus, XCircle } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ResidentReservationModal } from '../../components/resident/ResidentReservationModal'
import { api } from '../../lib/api'
import type { Reservation } from '../../types/administration'

const statusLabel: Record<string, string> = {
  pending: 'Pendiente confirmación',
  confirmed: 'Confirmada',
  cancelled: 'Cancelada',
}

function formatRange(starts: string, ends: string) {
  const s = new Date(starts)
  const e = new Date(ends)
  return `${s.toLocaleDateString('es-CL')} ${s.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })} – ${e.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}`
}

export function ResidentReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.resident.reservations.list().then(setReservations).catch(() => setReservations([]))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleCancel = async (id: string) => {
    if (!confirm('¿Cancelar esta reserva?')) return
    setBusy(true)
    try {
      await api.resident.reservations.cancel(id)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const upcoming = reservations.filter((r) => r.status === 'pending' || r.status === 'confirmed')
  const past = reservations.filter((r) => r.status === 'cancelled')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Mi edificio</p>
          <h2 className="text-xl font-bold text-domo-deepblue dark:text-domo-softwhite flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-domo-cobalt" />
            Mis reservas
          </h2>
          <p className="text-sm text-secondary mt-1">Quincho, sala multiuso y más</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-domo-cobalt text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            Nueva reserva
          </button>
          <Link to="/app" className="inline-flex items-center px-4 py-2.5 text-sm font-semibold text-domo-cobalt hover:underline">
            ← Mi hogar
          </Link>
        </div>
      </div>

      <section className="glass-panel p-5">
        <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite mb-4">Próximas</h3>
        {upcoming.length === 0 ? (
          <p className="text-sm text-secondary text-center py-8">No tienes reservas activas.</p>
        ) : (
          <div className="space-y-3">
            {upcoming.map((r) => (
              <div
                key={r.id}
                className="p-4 rounded-xl border border-domo-deepblue/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-domo-deepblue dark:text-domo-softwhite">{r.amenityName}</p>
                  <p className="text-sm text-secondary mt-1">{formatRange(r.startsAt, r.endsAt)}</p>
                  <span className="inline-block mt-2 text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-domo-cobalt/15 text-domo-cobalt">
                    {statusLabel[r.status]}
                  </span>
                  {r.notes && <p className="text-xs text-secondary mt-1 italic">{r.notes}</p>}
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleCancel(r.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-500/30 text-red-600 text-xs font-bold shrink-0"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Cancelar
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section className="glass-panel p-5 opacity-80">
          <h3 className="font-bold text-secondary mb-3">Canceladas</h3>
          <ul className="space-y-2 text-sm text-secondary">
            {past.map((r) => (
              <li key={r.id}>
                {r.amenityName} — {formatRange(r.startsAt, r.endsAt)}
              </li>
            ))}
          </ul>
        </section>
      )}

      <ResidentReservationModal open={modalOpen} onClose={() => setModalOpen(false)} onSaved={load} />
    </div>
  )
}
