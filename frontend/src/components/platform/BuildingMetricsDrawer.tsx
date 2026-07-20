import { Building2, Loader2, Ticket, Users, Wallet, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { Building, PlatformBuildingMetrics } from '../../types/platform'

type BuildingMetricsDrawerProps = {
  building: Building | null
  onClose: () => void
}

export function BuildingMetricsDrawer({ building, onClose }: BuildingMetricsDrawerProps) {
  const [metrics, setMetrics] = useState<PlatformBuildingMetrics | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!building) {
      setMetrics(null)
      return
    }
    setLoading(true)
    api.platform.buildings
      .metrics(building.id)
      .then(setMetrics)
      .catch(() => setMetrics(null))
      .finally(() => setLoading(false))
  }, [building])

  if (!building) return null

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div className="absolute inset-0 bg-black/45" onClick={onClose} />
      <aside className="relative w-full max-w-md h-full bg-white shadow-2xl flex flex-col">
        <div className="flex items-start justify-between p-6 border-b border-domo-deepblue/10">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Ficha edificio</p>
            <h2 className="text-xl font-bold text-domo-deepblue mt-1">{building.name}</h2>
            <p className="text-sm text-domo-deepblue/55">{building.city}</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-domo-cobalt/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-domo-cobalt" />
            </div>
          ) : metrics ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <MetricCard icon={Users} label="Residentes" value={metrics.residents} />
                <MetricCard icon={Building2} label="Unidades" value={metrics.units} />
                <MetricCard icon={Ticket} label="Tickets abiertos" value={metrics.openTickets} />
                <MetricCard icon={Users} label="Visitas hoy" value={metrics.visitsToday} />
                <MetricCard icon={Wallet} label="Cargos pendientes" value={metrics.pendingCharges} />
                <MetricCard icon={Ticket} label="Reclamos abiertos" value={metrics.openComplaints} />
              </div>
              <div className="rounded-xl border border-domo-deepblue/10 p-4 text-sm space-y-2">
                <p>
                  <span className="text-domo-deepblue/50">Plan:</span>{' '}
                  <span className="font-semibold text-domo-cobalt uppercase">{building.plan}</span>
                </p>
                <p>
                  <span className="text-domo-deepblue/50">Admin:</span> {building.adminEmail || '—'}
                </p>
                <p>
                  <span className="text-domo-deepblue/50">Marketplace:</span> {metrics.marketplaceItems}{' '}
                  publicaciones
                </p>
                <p>
                  <span className="text-domo-deepblue/50">IoT:</span> {metrics.automationDevices} dispositivos
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-domo-deepblue/45 mb-2">Módulos</p>
                <div className="flex flex-wrap gap-1.5">
                  {building.modules.map((m) => (
                    <span
                      key={m}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-domo-cobalt/10 text-domo-cobalt font-semibold"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-domo-deepblue/50 text-center py-8">No se pudieron cargar métricas.</p>
          )}
        </div>
      </aside>
    </div>
  )
}

function MetricCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users
  label: string
  value: number
}) {
  return (
    <div className="rounded-xl border border-domo-deepblue/10 bg-domo-softwhite p-3">
      <div className="flex items-center gap-2 text-domo-cobalt mb-1">
        <Icon className="w-4 h-4" />
        <span className="text-[10px] font-bold uppercase tracking-wider text-domo-deepblue/45">{label}</span>
      </div>
      <p className="text-2xl font-bold text-domo-deepblue">{value}</p>
    </div>
  )
}
