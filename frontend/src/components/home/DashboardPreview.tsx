import {
  Building2,
  LayoutDashboard,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react'
import './DashboardPreview.css'

const sidebarNav = [
  { icon: LayoutDashboard, label: 'Panel', active: false },
  { icon: ShoppingBag, label: 'Marketplace', active: true },
  { icon: Building2, label: 'Edificios', active: false },
  { icon: Users, label: 'Comunidad', active: false },
]

const marketplaceListings = [
  {
    name: 'Torre Norte',
    tag: 'Marketplace vecinal',
    price: '$12.990',
    rating: '4.9',
    units: '86 deptos',
    badge: 'Destacado',
    delay: '0.1s',
  },
  {
    name: 'Edificio Smart',
    tag: 'Servicios locales',
    price: '$8.500',
    rating: '4.8',
    units: '120 deptos',
    badge: null,
    delay: '0.2s',
  },
  {
    name: 'Condominio Aqua',
    tag: 'Reservas + comercio',
    price: '$15.200',
    rating: '5.0',
    units: '64 deptos',
    badge: 'Nuevo',
    delay: '0.3s',
  },
]

const chartBars = [42, 68, 55, 88, 72, 95]

const topStats = [
  { label: 'Edificios activos', value: '24', sub: '+3 este mes' },
  { label: 'Ventas vecinales', value: '$2.4M', sub: 'últimos 30 días' },
]

export function DashboardPreview() {
  return (
    <div className="relative w-full max-w-5xl mx-auto">
      <div className="absolute -inset-1 bg-gradient-to-r from-domo-cobalt/20 via-domo-deepblue/10 to-domo-cobalt/20 rounded-[18px] blur-xl opacity-60 pointer-events-none" />

      <div className="relative rounded-2xl border border-domo-cobalt/15 bg-white shadow-[0_24px_80px_rgba(30,58,95,0.12)] overflow-hidden dashboard-preview-shine">
        {/* Barra del navegador */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-domo-deepblue/[0.06] bg-gradient-to-r from-domo-softwhite to-white">
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400/90" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/90" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/90" />
          </div>
          <div className="flex-1 flex justify-center">
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-white border border-domo-deepblue/[0.08] shadow-sm min-w-[200px] sm:min-w-[280px]">
              <Search className="w-3 h-3 text-domo-cobalt shrink-0" />
              <span className="text-[10px] sm:text-xs text-domo-deepblue/50 font-mono truncate">
                app.URBANDESK.cl/marketplace
              </span>
            </div>
          </div>
          <span className="hidden sm:flex items-center gap-1.5 text-[10px] font-semibold text-domo-cobalt">
            <span className="w-1.5 h-1.5 rounded-full bg-domo-cobalt dashboard-preview-live" />
            En vivo
          </span>
        </div>

        <div className="flex min-h-[300px] sm:min-h-[360px]">
          {/* Sidebar */}
          <aside className="hidden sm:flex w-[72px] md:w-20 flex-col items-center gap-1 py-4 border-r border-domo-deepblue/[0.06] bg-domo-softwhite/80">
            {sidebarNav.map(({ icon: Icon, label, active }) => (
              <div
                key={label}
                title={label}
                className={`p-2.5 rounded-xl transition-all duration-300 ${
                  active
                    ? 'bg-domo-cobalt text-white dashboard-preview-sidebar-active'
                    : 'text-domo-deepblue/40 hover:text-domo-cobalt hover:bg-domo-cobalt/5'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
            ))}
          </aside>

          {/* Contenido principal */}
          <div className="flex-1 flex flex-col min-w-0 bg-white">
            {/* Header marketplace */}
            <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 border-b border-domo-deepblue/[0.05] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-domo-cobalt/10 text-domo-cobalt text-[10px] font-bold uppercase tracking-wider">
                    <Sparkles className="w-3 h-3" />
                    Marketplace
                  </span>
                  <span className="text-[10px] text-domo-deepblue/50 font-medium">12 edificios conectados</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-domo-deepblue mt-1.5">
                  Comercio entre comunidades
                </h3>
              </div>
              <div className="flex gap-2">
                {topStats.map((s, i) => (
                  <div
                    key={s.label}
                    className="hidden md:block px-3 py-2 rounded-xl bg-domo-softwhite border border-domo-cobalt/10 dashboard-preview-card"
                    style={{ animationDelay: `${0.05 + i * 0.08}s` }}
                  >
                    <p className="text-[9px] text-domo-deepblue/50 font-medium">{s.label}</p>
                    <p className="text-sm font-bold text-domo-cobalt">{s.value}</p>
                    <p className="text-[9px] text-emerald-600 font-medium">{s.sub}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 p-4 sm:p-5 grid lg:grid-cols-5 gap-4 overflow-hidden">
              {/* Listado marketplace */}
              <div className="lg:col-span-3 flex flex-col gap-2.5 min-h-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-bold text-domo-deepblue">Edificios en marketplace</p>
                  <span className="text-[10px] font-semibold text-domo-cobalt flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    +18% ventas
                  </span>
                </div>
                <div className="flex flex-col gap-2 overflow-hidden">
                  {marketplaceListings.map((item) => (
                    <div
                      key={item.name}
                      className="dashboard-preview-card group flex items-center gap-3 p-3 rounded-xl border border-domo-deepblue/[0.06] bg-gradient-to-r from-white to-domo-softwhite/50 hover:border-domo-cobalt/25 transition-all duration-300 cursor-default"
                      style={{ animationDelay: item.delay }}
                    >
                      <div className="w-11 h-11 rounded-xl bg-domo-cobalt/10 border border-domo-cobalt/15 flex items-center justify-center shrink-0 group-hover:bg-domo-cobalt/15 transition-colors">
                        <Building2 className="w-5 h-5 text-domo-cobalt" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-xs font-bold text-domo-deepblue truncate">{item.name}</p>
                          {item.badge && (
                            <span
                              className="dashboard-preview-badge text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-domo-cobalt text-white"
                              style={{ animationDelay: item.delay }}
                            >
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-domo-deepblue/50 mt-0.5">{item.tag}</p>
                        <p className="text-[10px] text-domo-deepblue/40 mt-0.5">{item.units}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-domo-cobalt">{item.price}</p>
                        <p className="text-[10px] text-domo-deepblue/50 flex items-center justify-end gap-0.5 mt-0.5">
                          <Star className="w-2.5 h-2.5 fill-domo-cobalt text-domo-cobalt" />
                          {item.rating}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Panel derecho: gráfico + actividad */}
              <div className="lg:col-span-2 flex flex-col gap-3 min-h-0">
                <div className="relative rounded-xl border border-domo-cobalt/15 bg-gradient-to-br from-domo-softwhite to-white p-4 overflow-hidden flex-1 min-h-[140px]">
                  <div className="absolute inset-0 dashboard-preview-scan pointer-events-none">
                    <div className="h-8 w-full bg-gradient-to-b from-domo-cobalt/10 to-transparent" />
                  </div>
                  <p className="text-[10px] font-bold text-domo-deepblue/60 uppercase tracking-wider">
                    Ingresos por edificio
                  </p>
                  <div className="flex items-end gap-1.5 h-[100px] mt-3 px-1">
                    {chartBars.map((h, i) => (
                      <div key={i} className="flex-1 flex flex-col justify-end h-full">
                        <div
                          className="w-full rounded-t-md bg-gradient-to-t from-domo-deepblue to-domo-cobalt dashboard-preview-bar"
                          style={{ height: `${h}%`, animationDelay: `${0.2 + i * 0.08}s` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  className="rounded-xl p-4 border border-domo-cobalt/20 bg-domo-cobalt text-white dashboard-preview-card"
                  style={{ animationDelay: '0.45s' }}
                >
                  <p className="text-[10px] font-medium text-white/70">Transacciones hoy</p>
                  <p className="text-2xl sm:text-3xl font-bold mt-1 tracking-tight">+127</p>
                  <p className="text-[10px] text-white/60 mt-2">8 edificios con ventas activas</p>
                  <div className="mt-3 h-1.5 rounded-full bg-white/20 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white/90 animate-pulse"
                      style={{ width: '72%', animationDuration: '2s' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
