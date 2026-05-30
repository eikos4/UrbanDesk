import {
  AlertTriangle,
  Building2,
  DollarSign,
  Globe2,
  ShoppingBag,
  Ticket,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { StatCard } from '../../components/StatCard'
import { defaultPlatformActivity, defaultPlatformStats } from '../../data/platformDefaults'
import { api } from '../../lib/api'
import type { PlatformActivity, PlatformStats } from '../../types/platform'

const activityIcons: Record<PlatformActivity['type'], React.ReactNode> = {
  building: <Building2 className="w-4 h-4 text-domo-cobalt" />,
  user: <Users className="w-4 h-4 text-domo-cobalt" />,
  alert: <AlertTriangle className="w-4 h-4 text-amber-500" />,
  payment: <DollarSign className="w-4 h-4 text-emerald-600" />,
}

function formatCLP(n: number) {
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(n)
}

export function PlatformDashboard() {
  const [stats, setStats] = useState<PlatformStats>(defaultPlatformStats)
  const [activity, setActivity] = useState<PlatformActivity[]>(defaultPlatformActivity)
  const [apiOnline, setApiOnline] = useState<boolean | null>(null)

  useEffect(() => {
    api.health().then(() => setApiOnline(true)).catch(() => setApiOnline(false))
    api.platform.stats().then(setStats).catch(() => {})
    api.platform.activity().then(setActivity).catch(() => {})
  }, [])

  return (
    <div className="space-y-8">
      {apiOnline === false && (
        <div className="glass-panel p-4 border-domo-cobalt/30 text-sm text-domo-deepblue">
          Backend offline — mostrando datos de demostración.
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">URBANDESK Platform</p>
          <p className="text-sm text-domo-deepblue/60 mt-1">
            {stats.activeBuildings} edificios activos de {stats.totalBuildings} registrados
          </p>
        </div>
          <Link to="/app/platform/edificios" className="btn-primary text-sm px-5 py-2.5 inline-flex">
            Gestionar edificios
          </Link>
      </div>

      <section>
        <h3 className="text-sm font-medium opacity-60 uppercase tracking-wider mb-4">Métricas globales</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Edificios" value={stats.totalBuildings} icon={Building2} trend={`${stats.activeBuildings} activos`} accent />
          <StatCard label="Residentes" value={stats.totalResidents.toLocaleString('es-CL')} icon={Users} trend="+8%" />
          <StatCard label="Unidades" value={stats.totalUnits.toLocaleString('es-CL')} icon={Globe2} />
          <StatCard label="Ingresos / mes" value={formatCLP(stats.monthlyRevenue)} icon={DollarSign} trend="↑ 12%" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-4">
          <StatCard label="Tickets abiertos" value={stats.openTickets} icon={Ticket} />
          <StatCard label="Alertas críticas" value={stats.criticalAlerts} icon={AlertTriangle} />
          <StatCard label="Ventas marketplace" value={stats.marketplaceTransactions} icon={ShoppingBag} />
          <StatCard
            label="Tasa activación"
            value={`${Math.round((stats.activeBuildings / stats.totalBuildings) * 100)}%`}
            icon={TrendingUp}
            accent
          />
        </div>
      </section>

      <div className="grid lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 glass-panel p-6">
          <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite mb-4">Resumen por plan</h3>
          <div className="space-y-4">
            {[
              { plan: 'Enterprise', count: 8, pct: 33, color: 'bg-domo-deepblue' },
              { plan: 'Edificio Smart', count: 12, pct: 50, color: 'bg-domo-cobalt' },
              { plan: 'Residente (gratis)', count: 4, pct: 17, color: 'bg-domo-cobalt/40' },
            ].map((row) => (
              <div key={row.plan}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-domo-deepblue dark:text-domo-softwhite">{row.plan}</span>
                  <span className="text-domo-cobalt font-semibold">{row.count} edificios</span>
                </div>
                <div className="h-2 rounded-full bg-domo-deepblue/10 overflow-hidden">
                  <div className={`h-full rounded-full ${row.color} transition-all duration-700`} style={{ width: `${row.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="glass-panel p-6">
          <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite mb-4">Actividad reciente</h3>
          <ul className="space-y-4">
            {activity.map((item) => (
              <li key={item.id} className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-domo-cobalt/10 flex items-center justify-center shrink-0">
                  {activityIcons[item.type]}
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-domo-deepblue dark:text-domo-softwhite leading-snug">{item.message}</p>
                  <p className="text-xs text-domo-deepblue/50 mt-0.5">{item.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
