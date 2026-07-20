import { History } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { SecurityLog } from '../../types/security'

const eventLabels: Record<string, string> = {
  visit: 'Visita',
  access: 'Acceso',
  payment: 'Pago',
  expense: 'Gasto',
  administration: 'Administración',
  incident: 'Incidente',
}

function formatWhen(iso: string) {
  try {
    return new Date(iso).toLocaleString('es-CL', {
      dateStyle: 'short',
      timeStyle: 'short',
    })
  } catch {
    return iso
  }
}

export function AuditTrailPanel({ limit = 40, title = 'Trazabilidad reciente' }: { limit?: number; title?: string }) {
  const [logs, setLogs] = useState<SecurityLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.security
      .audit(limit)
      .then(setLogs)
      .catch(() => setLogs([]))
      .finally(() => setLoading(false))
  }, [limit])

  return (
    <section className="glass-panel p-6 space-y-4">
      <div className="flex items-center gap-2">
        <History className="w-5 h-5 text-domo-cobalt" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-domo-deepblue">{title}</h3>
      </div>
      <p className="text-sm text-domo-deepblue/55">
        Registro de acciones: visitas, ingresos, pagos de cargos y eventos operativos.
      </p>
      {loading ? (
        <p className="text-sm text-domo-deepblue/45 py-6 text-center">Cargando auditoría…</p>
      ) : logs.length === 0 ? (
        <p className="text-sm text-domo-deepblue/45 py-6 text-center">Sin eventos registrados aún.</p>
      ) : (
        <ul className="divide-y divide-domo-deepblue/8 max-h-[420px] overflow-y-auto">
          {logs.map((log) => (
            <li key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-domo-cobalt mr-2">
                  {eventLabels[log.eventType] ?? log.eventType}
                </span>
                <p className="text-sm text-domo-deepblue">{log.message}</p>
                {log.actorName && (
                  <p className="text-xs text-domo-deepblue/50 mt-0.5">Por: {log.actorName}</p>
                )}
              </div>
              <time className="text-xs text-domo-deepblue/45 shrink-0">{formatWhen(log.createdAt)}</time>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
