import {
  AlertTriangle,
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  Home,
  LogIn,
  LogOut,
  MapPin,
  MessageCircle,
  Package,
  Plus,
  Radio,
  Car,
  FileDown,
  Shield,
  ShoppingBag,
  Ticket,
  UserCheck,
  Users,
  Wifi,
  XCircle,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ModuleCard } from '../ModuleCard'
import { ParcelFormModal } from '../reception/ParcelFormModal'
import { VisitFormModal } from '../security/VisitFormModal'
import { ReceptionVisitScan } from '../security/ReceptionVisitScan'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../lib/api'
import type { DashboardStats, ModuleInfo } from '../../types'
import type { ReceptionDeskPayload } from '../../types/reception'
import type { ParkingDeskPayload } from '../../types/parking'
import { parcelStatusLabel } from '../../types/reception'
import type { Resident } from '../../types/residents'
import { visitStatusLabel, type VisitRequest } from '../../types/security'

const moduleIcons: Record<string, React.ReactNode> = {
  residents: <Users className="w-6 h-6" />,
  administration: <Home className="w-6 h-6" />,
  security: <Shield className="w-6 h-6" />,
  marketplace: <ShoppingBag className="w-6 h-6" />,
  automation: <Wifi className="w-6 h-6" />,
  community: <MessageCircle className="w-6 h-6" />,
  parking: <Car className="w-6 h-6" />,
  maintenance: <Ticket className="w-6 h-6" />,
  vendors: <Package className="w-6 h-6" />,
}

const modulePaths: Record<string, string> = {
  residents: '/app/residentes',
  administration: '/app/administracion',
  security: '/app/seguridad',
  marketplace: '/app/marketplace',
  automation: '/app/automatizacion',
  community: '/app/comunidad',
  parking: '/app/estacionamiento',
  maintenance: '/app/mantenimiento',
  vendors: '/app/proveedores',
}

const receptionModuleIds = new Set(['security', 'parking', 'maintenance', 'community'])

const defaultModules: ModuleInfo[] = [
  { id: 'residents', name: 'Residentes', description: 'Directorio, unidades y perfiles.', status: 'active' },
  { id: 'administration', name: 'Administración', description: 'Gastos comunes, pagos y reservas.', status: 'active' },
  { id: 'security', name: 'Seguridad', description: 'Control de acceso y monitoreo.', status: 'active' },
  { id: 'marketplace', name: 'Marketplace', description: 'Comercio entre vecinos.', status: 'beta' },
  { id: 'automation', name: 'Automatización', description: 'Domótica y escenas.', status: 'beta' },
  { id: 'community', name: 'Comunidad', description: 'Avisos y comunicación.', status: 'active' },
]

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
  } catch {
    return '—'
  }
}

function visitStatusClass(status: VisitRequest['status']) {
  switch (status) {
    case 'expected':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
    case 'checked_in':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
    case 'checked_out':
      return 'bg-domo-deepblue/10 text-domo-deepblue/70 dark:text-domo-softwhite/60'
    case 'denied':
      return 'bg-red-500/15 text-red-600 dark:text-red-300'
    default:
      return 'bg-domo-deepblue/10'
  }
}

function parcelStatusClass(status: keyof typeof parcelStatusLabel) {
  switch (status) {
    case 'pending':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
    case 'notified':
      return 'bg-domo-cobalt/15 text-domo-cobalt'
    case 'picked_up':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
    default:
      return ''
  }
}

export function ReceptionDeskDashboard() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'building'
  const isReception = user?.role === 'reception'

  const [desk, setDesk] = useState<ReceptionDeskPayload | null>(null)
  const [adminStats, setAdminStats] = useState<DashboardStats | null>(null)
  const [residents, setResidents] = useState<Resident[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [visitModalOpen, setVisitModalOpen] = useState(false)
  const [parcelModalOpen, setParcelModalOpen] = useState(false)
  const [modules, setModules] = useState<ModuleInfo[]>(defaultModules)
  const [parkingDesk, setParkingDesk] = useState<ParkingDeskPayload | null>(null)
  const [reportBusy, setReportBusy] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    const requests: [
      Promise<ReceptionDeskPayload>,
      Promise<Resident[]>,
      Promise<DashboardStats | null>,
      Promise<ParkingDeskPayload | null>,
    ] = [
      api.reception.desk(),
      api.residents.list(),
      isAdmin ? api.dashboard.stats() : Promise.resolve(null),
      api.parking.desk().catch(() => null),
    ]

    Promise.all(requests)
      .then(([d, r, admin, parking]) => {
        setDesk(d)
        setResidents(r)
        setAdminStats(admin)
        setParkingDesk(parking)
      })
      .catch(() => {
        setDesk(null)
        setAdminStats(null)
      })
      .finally(() => setLoading(false))
  }, [isAdmin])

  useEffect(() => {
    load()
    const interval = setInterval(load, 60_000)
    return () => clearInterval(interval)
  }, [load])

  useEffect(() => {
    api.modules()
      .then((mods) => {
        const filtered = isReception
          ? mods.filter((m) => receptionModuleIds.has(m.id))
          : mods
        setModules(filtered.length > 0 ? filtered : defaultModules)
      })
      .catch(() => {})
  }, [isReception])

  const handleVisitAction = async (id: string, status: 'checked_in' | 'checked_out' | 'denied') => {
    setBusy(true)
    try {
      await api.security.visits.update(id, { status })
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const handleNotifyParcel = async (id: string) => {
    setBusy(true)
    try {
      await api.reception.parcels.notify(id)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al notificar')
    } finally {
      setBusy(false)
    }
  }

  const handleDownloadReport = async () => {
    setReportBusy(true)
    try {
      const { downloadBuildingReportPdf } = await import('../../lib/buildingReport/downloadBuildingReport')
      await downloadBuildingReportPdf()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'No se pudo generar el informe PDF')
    } finally {
      setReportBusy(false)
    }
  }

  const handlePickupParcel = async (id: string) => {
    setBusy(true)
    try {
      await api.reception.parcels.markPickedUp(id)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  if (loading && !desk) {
    return (
      <div className="glass-panel p-12 text-center text-secondary animate-pulse">
        Cargando {isReception ? 'vista de recepción' : 'panel del edificio'}...
      </div>
    )
  }

  const building = desk?.building
  const stats = desk?.stats
  const pageTitle = isReception ? 'Vista conserjería' : 'Panel del edificio'

  return (
    <div className="space-y-6">
      {(isReception || isAdmin) && <ReceptionVisitScan onCheckedIn={load} />}
      {/* Edificio conectado */}
      <div className="glass-panel p-5 border-domo-cobalt/25 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-domo-cobalt/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-domo-cobalt/15">
              <Building2 className="w-8 h-8 text-domo-cobalt" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-domo-deepblue dark:text-domo-softwhite">
                  {building?.name ?? user?.community ?? 'Mi edificio'}
                </h2>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                  <Radio className="w-3 h-3" />
                  Conectado
                </span>
              </div>
              <p className="text-sm text-secondary mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                {building?.address}
                {building?.city ? `, ${building.city}` : ''}
              </p>
              <p className="text-xs text-domo-deepblue/50 dark:text-domo-softwhite/50 mt-2">
                {stats?.unitsTotal ?? 0} unidades · {stats?.residentsActive ?? 0} residentes activos ·{' '}
                {pageTitle}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {isAdmin && (
              <button
                type="button"
                disabled={reportBusy}
                onClick={handleDownloadReport}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-domo-deepblue text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
              >
                <FileDown className="w-4 h-4" />
                {reportBusy ? 'Generando PDF…' : 'Informe PDF'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setVisitModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-domo-cobalt text-white text-sm font-semibold hover:opacity-90"
            >
              <Plus className="w-4 h-4" />
              Nueva visita
            </button>
            <button
              type="button"
              onClick={() => setParcelModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-domo-cobalt text-domo-cobalt text-sm font-semibold hover:bg-domo-cobalt/10"
            >
              <Package className="w-4 h-4" />
              Registrar encargo
            </button>
            <Link
              to="/app/estacionamiento"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-domo-deepblue/70 dark:text-domo-softwhite/70 hover:bg-domo-cobalt/10"
            >
              <Car className="w-4 h-4" />
              Estacionamiento →
            </Link>
            <Link
              to="/app/seguridad"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-domo-deepblue/70 dark:text-domo-softwhite/70 hover:bg-domo-cobalt/10"
            >
              Seguridad →
            </Link>
          </div>
        </div>
      </div>

      {/* KPIs administración (solo admin edificio) */}
      {isAdmin && adminStats && (
        <section>
          <h3 className="text-sm font-medium text-domo-deepblue/60 dark:text-domo-softwhite/50 uppercase tracking-wider mb-3">
            Resumen del edificio
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
            {[
              { label: 'Residentes', value: adminStats.residents, icon: Users },
              { label: 'Unidades', value: adminStats.units, icon: Building2 },
              { label: 'Tickets abiertos', value: adminStats.openTickets, icon: Ticket },
              { label: 'Alertas seguridad', value: adminStats.securityAlerts, icon: Shield },
              { label: 'Marketplace', value: adminStats.marketplaceItems, icon: ShoppingBag },
              { label: 'Dispositivos IoT', value: adminStats.automationDevices, icon: Wifi },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="glass-panel p-4">
                <Icon className="w-5 h-5 mb-2 text-domo-cobalt" />
                <p className="text-2xl font-bold text-domo-deepblue dark:text-domo-softwhite">{value}</p>
                <p className="text-[11px] text-secondary mt-0.5 leading-tight">{label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* KPIs recepción / operación diaria */}
      {stats && (
        <section>
          <h3 className="text-sm font-medium text-domo-deepblue/60 dark:text-domo-softwhite/50 uppercase tracking-wider mb-3">
            {isReception ? 'Operación de hoy' : 'Recepción y conserjería'}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
            {[
              { label: 'Visitas hoy', value: stats.visitsToday, icon: Users, accent: true },
              { label: 'Esperando ingreso', value: stats.visitsExpected, icon: Clock },
              { label: 'En el edificio', value: stats.visitsCheckedIn, icon: LogIn },
              { label: 'Encargos pendientes', value: stats.parcelsPending, icon: Package },
              { label: 'Avisados', value: stats.parcelsNotified, icon: Bell },
              { label: 'Encargos hoy', value: stats.parcelsToday, icon: CheckCircle2 },
            ].map(({ label, value, icon: Icon, accent }) => (
              <div
                key={label}
                className={`glass-panel p-4 ${accent ? 'border-domo-cobalt/30 glow-cobalt' : ''}`}
              >
                <Icon
                  className={`w-5 h-5 mb-2 ${accent ? 'text-domo-cobalt' : 'text-domo-deepblue/50 dark:text-domo-softwhite/50'}`}
                />
                <p className="text-2xl font-bold text-domo-deepblue dark:text-domo-softwhite">{value}</p>
                <p className="text-[11px] text-secondary mt-0.5 leading-tight">{label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {parkingDesk?.stats && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-domo-deepblue/60 dark:text-domo-softwhite/50 uppercase tracking-wider">
              Estacionamiento
            </h3>
            <Link to="/app/estacionamiento" className="text-xs text-domo-cobalt hover:underline">
              Ver panel completo →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                label: 'Plazas visita libres',
                value: `${parkingDesk.stats.visitorSpotsFree}/${parkingDesk.stats.visitorSpotsTotal}`,
                icon: MapPin,
              },
              {
                label: 'Vehículos dentro',
                value: parkingDesk.stats.vehiclesInside,
                icon: Car,
              },
              {
                label: 'Sesiones hoy',
                value: parkingDesk.stats.sessionsToday,
                icon: Clock,
              },
              {
                label: 'Tiempo excedido',
                value: parkingDesk.stats.overdueSessions,
                icon: AlertTriangle,
                warn: parkingDesk.stats.overdueSessions > 0,
              },
            ].map(({ label, value, icon: Icon, warn }) => (
              <div
                key={label}
                className={`glass-panel p-4 ${warn ? 'border-amber-500/40' : ''}`}
              >
                <Icon className={`w-5 h-5 mb-2 ${warn ? 'text-amber-600' : 'text-domo-cobalt'}`} />
                <p className="text-2xl font-bold text-domo-deepblue dark:text-domo-softwhite">{value}</p>
                <p className="text-[11px] text-secondary mt-0.5 leading-tight">{label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid xl:grid-cols-5 gap-6">
        {/* Agenda visitas */}
        <section className="xl:col-span-3 glass-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-domo-cobalt" />
                Agenda de visitas
              </h3>
              <p className="text-xs text-secondary mt-0.5">Destino por departamento y residente anfitrión</p>
            </div>
          </div>
          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {(desk?.visits ?? []).length === 0 ? (
              <p className="text-center py-10 text-secondary text-sm">No hay visitas programadas para hoy.</p>
            ) : (
              desk?.visits.map((v) => (
                <div
                  key={v.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border border-domo-deepblue/10 dark:border-white/10 bg-domo-softwhite/30 dark:bg-white/5"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-domo-deepblue dark:text-domo-softwhite">{v.visitorName}</p>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${visitStatusClass(v.status)}`}
                      >
                        {visitStatusLabel[v.status]}
                      </span>
                    </div>
                    <p className="text-sm text-domo-cobalt font-medium mt-1">
                      → Depto {v.unitNumber ?? '—'} · {v.hostName ?? 'Sin anfitrión'}
                    </p>
                    <p className="text-xs text-secondary mt-1">
                      {formatTime(v.expectedAt)}
                      {v.vehiclePlate ? ` · Vehículo ${v.vehiclePlate}` : ''}
                      {v.documentId ? ` · ${v.documentId}` : ''}
                    </p>
                    {v.notes && <p className="text-xs text-secondary mt-1 italic">{v.notes}</p>}
                  </div>
                  {v.status === 'expected' && (
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleVisitAction(v.id, 'checked_in')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:opacity-90"
                      >
                        Ingreso
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleVisitAction(v.id, 'denied')}
                        className="p-1.5 rounded-lg border border-red-500/30 text-red-600 hover:bg-red-500/10"
                        aria-label="Denegar"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  {v.status === 'checked_in' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleVisitAction(v.id, 'checked_out')}
                      className="px-3 py-1.5 rounded-lg bg-domo-deepblue text-white text-xs font-bold hover:opacity-90 flex items-center gap-1"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Salida
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        {/* Encargos */}
        <section className="xl:col-span-2 glass-panel p-5">
          <div className="mb-4">
            <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite flex items-center gap-2">
              <Package className="w-5 h-5 text-domo-cobalt" />
              Encargos en conserjería
            </h3>
            <p className="text-xs text-secondary mt-0.5">Notificar al residente y marcar retiro</p>
          </div>
          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {(desk?.parcels ?? []).length === 0 ? (
              <p className="text-center py-10 text-secondary text-sm">No hay encargos pendientes.</p>
            ) : (
              desk?.parcels.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-xl border border-domo-deepblue/10 dark:border-white/10 bg-domo-softwhite/30 dark:bg-white/5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-domo-deepblue dark:text-domo-softwhite">{p.carrier}</p>
                      <p className="text-sm text-secondary">{p.description}</p>
                    </div>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md shrink-0 ${parcelStatusClass(p.status)}`}
                    >
                      {parcelStatusLabel[p.status]}
                    </span>
                  </div>
                  <p className="text-sm text-domo-cobalt font-medium mt-2">
                    Para: {p.residentName} · Depto {p.unitNumber ?? '—'}
                  </p>
                  {p.trackingCode && (
                    <p className="text-[10px] font-mono text-secondary mt-1">{p.trackingCode}</p>
                  )}
                  <div className="flex flex-wrap gap-2 mt-3">
                    {p.status === 'pending' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleNotifyParcel(p.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-domo-cobalt text-white text-xs font-bold"
                      >
                        <Bell className="w-3.5 h-3.5" />
                        Notificar residente
                      </button>
                    )}
                    {p.status === 'notified' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handlePickupParcel(p.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-emerald-600 text-emerald-700 dark:text-emerald-300 text-xs font-bold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Marcar retirado
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Actividad reciente */}
      <section className="glass-panel p-5">
        <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite mb-4">Actividad en tiempo real</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {(desk?.recentActivity ?? []).slice(0, 9).map((log) => (
            <div
              key={log.id}
              className="px-3 py-2.5 rounded-xl border border-domo-deepblue/8 dark:border-white/8 text-sm"
            >
              <p className="text-domo-deepblue dark:text-domo-softwhite leading-snug">{log.message}</p>
              <p className="text-[10px] text-secondary mt-1">
                {log.actorName} · {formatTime(log.createdAt)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Accesos directos a módulos */}
      <section>
        <h3 className="text-sm font-medium text-domo-deepblue/60 dark:text-domo-softwhite/50 uppercase tracking-wider mb-4">
          Módulos
        </h3>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {modules.map((mod) => (
            <ModuleCard
              key={mod.id}
              module={mod}
              icon={moduleIcons[mod.id] ?? <AlertTriangle className="w-6 h-6" />}
              path={modulePaths[mod.id] ?? '/app'}
            />
          ))}
        </div>
      </section>

      <VisitFormModal
        open={visitModalOpen}
        isAdmin
        residents={residents}
        onClose={() => setVisitModalOpen(false)}
        onSaved={load}
      />
      <ParcelFormModal
        open={parcelModalOpen}
        residents={residents}
        onClose={() => setParcelModalOpen(false)}
        onSaved={load}
      />
    </div>
  )
}
