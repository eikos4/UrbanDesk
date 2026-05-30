import {
  Bell,
  Building2,
  ChevronRight,
  Clock,
  Home,
  LogIn,
  MapPin,
  Megaphone,
  MessageCircle,
  Package,
  Plus,
  Shield,
  Car,
  Wrench,
  MessageSquareWarning,
  ShoppingBag,
  UserCheck,
  Users,
  Wallet,
  Wifi,
  CalendarDays,
  FileText,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ModuleCard } from '../ModuleCard'
import { VisitFormModal } from '../security/VisitFormModal'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../lib/api'
import type { ModuleInfo } from '../../types'
import type { ResidentHomePayload } from '../../types/residentHome'
import { parcelStatusLabel } from '../../types/reception'
import { complaintStatusLabel, ticketKindLabel } from '../../types/complaints'
import { visitStatusLabel, type VisitRequest } from '../../types/security'
import { formatCLP } from '../../types/administration'
import { ResidentReservationModal } from '../resident/ResidentReservationModal'

const moduleIcons: Record<string, React.ReactNode> = {
  security: <Shield className="w-6 h-6" />,
  marketplace: <ShoppingBag className="w-6 h-6" />,
  automation: <Wifi className="w-6 h-6" />,
  community: <MessageCircle className="w-6 h-6" />,
  parking: <Car className="w-6 h-6" />,
  maintenance: <Wrench className="w-6 h-6" />,
  complaints: <MessageSquareWarning className="w-6 h-6" />,
}

const modulePaths: Record<string, string> = {
  security: '/app/seguridad',
  parking: '/app/estacionamiento',
  marketplace: '/app/marketplace',
  automation: '/app/automatizacion',
  community: '/app/comunidad',
  maintenance: '/app/mantenimiento',
  complaints: '/app/mis-reclamos',
}

const residentModuleIds = new Set([
  'security',
  'parking',
  'maintenance',
  'complaints',
  'marketplace',
  'automation',
  'community',
])

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleString('es-CL', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return '—'
  }
}

function formatPrice(n: number) {
  return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(n)
}

function visitStatusClass(status: VisitRequest['status']) {
  switch (status) {
    case 'expected':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
    case 'checked_in':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
    default:
      return 'bg-domo-deepblue/10 text-domo-deepblue/70 dark:text-domo-softwhite/60'
  }
}

function parcelStatusClass(status: keyof typeof parcelStatusLabel) {
  switch (status) {
    case 'pending':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
    case 'notified':
      return 'bg-domo-cobalt/15 text-domo-cobalt'
    default:
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
  }
}

export function ResidentHomeDashboard() {
  const { user } = useAuth()
  const [home, setHome] = useState<ResidentHomePayload | null>(null)
  const [modules, setModules] = useState<ModuleInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [visitModalOpen, setVisitModalOpen] = useState(false)
  const [reserveModalOpen, setReserveModalOpen] = useState(false)
  const [payBusy, setPayBusy] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    api.dashboard
      .home()
      .then(setHome)
      .catch(() => setHome(null))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
    api.modules()
      .then((mods) => setModules(mods.filter((m) => residentModuleIds.has(m.id) && m.status !== 'coming_soon')))
      .catch(() => {})
  }, [load])

  const handlePayCharge = async (id: string) => {
    if (!confirm('¿Confirmas el pago? (demo)')) return
    setPayBusy(true)
    try {
      await api.resident.charges.pay(id)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setPayBusy(false)
    }
  }

  const handleMarkRead = async (id: string) => {
    try {
      await api.dashboard.notifications.markRead(id)
      load()
    } catch {
      /* ignore */
    }
  }

  if (loading && !home) {
    return (
      <div className="glass-panel p-12 text-center text-secondary animate-pulse">
        Cargando tu hogar...
      </div>
    )
  }

  const building = home?.building
  const stats = home?.stats

  return (
    <div className="space-y-6">
      {/* Mi edificio */}
      <div className="glass-panel p-5 border-domo-cobalt/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-domo-cobalt/8 rounded-full blur-3xl" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-domo-cobalt/15">
              <Home className="w-8 h-8 text-domo-cobalt" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Mi hogar</p>
              <h2 className="text-xl font-bold text-domo-deepblue dark:text-domo-softwhite">
                {building?.name ?? user?.community ?? 'Mi edificio'}
              </h2>
              <p className="text-sm text-secondary mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                Depto {building?.unitNumber ?? '—'}
                {building?.address ? ` · ${building.address}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setVisitModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-domo-cobalt text-white text-sm font-semibold hover:opacity-90 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Registrar visita
          </button>
        </div>
      </div>

      {/* Notificaciones */}
      {(home?.notifications ?? []).filter((n) => !n.read).length > 0 && (
        <section className="space-y-2">
          {(home?.notifications ?? [])
            .filter((n) => !n.read)
            .map((n) => (
              <div
                key={n.id}
                className="glass-panel p-4 border-domo-cobalt/30 flex items-start gap-3"
              >
                <Bell className="w-5 h-5 text-domo-cobalt shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-domo-deepblue dark:text-domo-softwhite">{n.title}</p>
                  <p className="text-sm text-secondary mt-0.5">{n.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleMarkRead(n.id)}
                  className="text-xs font-bold text-domo-cobalt hover:underline shrink-0"
                >
                  Marcar leída
                </button>
              </div>
            ))}
        </section>
      )}

      {/* KPIs */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {[
            { label: 'Pagos pend.', value: stats.pendingPayments, icon: Wallet, accent: stats.pendingPayments > 0 },
            { label: 'Encargos', value: stats.parcelsWaiting, icon: Package, accent: stats.parcelsWaiting > 0 },
            { label: 'Reservas', value: stats.upcomingReservations, icon: CalendarDays },
            { label: 'Visitas', value: stats.visitsExpected, icon: UserCheck },
            { label: 'En edificio', value: stats.visitsInBuilding, icon: LogIn },
            { label: 'Avisos', value: stats.announcementsCount, icon: Megaphone },
            { label: 'Docs', value: stats.documentsCount, icon: FileText },
            { label: 'Alertas', value: stats.unreadNotifications, icon: Bell, accent: stats.unreadNotifications > 0 },
            {
              label: 'Reclamos',
              value: stats.openComplaints ?? 0,
              icon: MessageSquareWarning,
              accent: (stats.openComplaints ?? 0) > 0,
            },
          ].map(({ label, value, icon: Icon, accent }) => (
            <div
              key={label}
              className={`glass-panel p-4 ${accent ? 'border-domo-cobalt/30' : ''}`}
            >
              <Icon className={`w-5 h-5 mb-2 ${accent ? 'text-domo-cobalt' : 'text-domo-deepblue/50 dark:text-domo-softwhite/50'}`} />
              <p className="text-2xl font-bold text-domo-deepblue dark:text-domo-softwhite">{value}</p>
              <p className="text-[11px] text-secondary mt-0.5 leading-tight">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Pagos, reservas, documentos */}
      <div className="grid lg:grid-cols-3 gap-4">
        <section className="glass-panel p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite flex items-center gap-2 text-sm">
              <Wallet className="w-4 h-4 text-domo-cobalt" />
              Mis pagos
            </h3>
            <Link to="/app/mis-pagos" className="text-xs font-semibold text-domo-cobalt">Ver todo →</Link>
          </div>
          {(home?.charges ?? []).filter((c) => c.status === 'pending').length === 0 ? (
            <p className="text-xs text-secondary">Sin pagos pendientes.</p>
          ) : (
            home?.charges
              .filter((c) => c.status === 'pending')
              .slice(0, 2)
              .map((c) => (
                <div key={c.id} className="mt-2 p-3 rounded-xl border border-amber-500/20">
                  <p className="font-medium text-sm text-domo-deepblue dark:text-domo-softwhite">{c.periodLabel}</p>
                  <p className="text-lg font-bold text-domo-cobalt">{formatCLP(c.amount)}</p>
                  <button
                    type="button"
                    disabled={payBusy}
                    onClick={() => handlePayCharge(c.id)}
                    className="mt-2 w-full py-1.5 rounded-lg bg-domo-cobalt text-white text-xs font-bold"
                  >
                    Pagar
                  </button>
                </div>
              ))
          )}
        </section>

        <section className="glass-panel p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite flex items-center gap-2 text-sm">
              <CalendarDays className="w-4 h-4 text-domo-cobalt" />
              Mis reservas
            </h3>
            <Link to="/app/mis-reservas" className="text-xs font-semibold text-domo-cobalt">Ver todo →</Link>
          </div>
          {(home?.reservations ?? []).length === 0 ? (
            <p className="text-xs text-secondary">Sin reservas.</p>
          ) : (
            home?.reservations.slice(0, 2).map((r) => (
              <div key={r.id} className="mt-2 p-3 rounded-xl border border-domo-deepblue/10 dark:border-white/10">
                <p className="font-medium text-sm text-domo-deepblue dark:text-domo-softwhite">{r.amenityName}</p>
                <p className="text-xs text-secondary">{formatTime(r.startsAt)}</p>
              </div>
            ))
          )}
          <button
            type="button"
            onClick={() => setReserveModalOpen(true)}
            className="mt-3 w-full py-1.5 rounded-lg border border-domo-cobalt text-domo-cobalt text-xs font-bold"
          >
            + Reservar espacio
          </button>
        </section>

        <section className="glass-panel p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite flex items-center gap-2 text-sm">
              <FileText className="w-4 h-4 text-domo-cobalt" />
              Documentos
            </h3>
            <Link to="/app/documentos" className="text-xs font-semibold text-domo-cobalt">Ver todo →</Link>
          </div>
          {(home?.documents ?? []).length === 0 ? (
            <p className="text-xs text-secondary">Sin documentos.</p>
          ) : (
            home?.documents.slice(0, 3).map((d) => (
              <p key={d.id} className="mt-2 text-sm text-domo-deepblue dark:text-domo-softwhite truncate flex items-center gap-2">
                <span className="truncate">· {d.title}</span>
                {d.requiresSignature && !d.mySignature && (
                  <span className="shrink-0 text-[10px] font-bold uppercase text-amber-600">Pendiente</span>
                )}
              </p>
            ))
          )}
        </section>
      </div>

      {/* Mis reclamos */}
      <section className="glass-panel p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite flex items-center gap-2">
            <MessageSquareWarning className="w-5 h-5 text-domo-cobalt" />
            Mis reclamos
          </h3>
          <Link to="/app/mis-reclamos" className="text-xs font-semibold text-domo-cobalt hover:underline">
            Ver todo →
          </Link>
        </div>
        <div className="space-y-2">
          {(home?.complaints ?? []).length === 0 ? (
            <p className="text-sm text-secondary py-4 text-center">
              No tienes reclamos activos.{' '}
              <Link to="/app/mis-reclamos" className="text-domo-cobalt font-semibold">
                Crear uno
              </Link>
            </p>
          ) : (
            home?.complaints.map((c) => (
              <Link
                key={c.id}
                to="/app/mis-reclamos"
                className="block p-4 rounded-xl border border-domo-deepblue/10 dark:border-white/10 bg-domo-softwhite/30 dark:bg-white/5 hover:border-domo-cobalt/30"
              >
                <div className="flex justify-between gap-2">
                  <div>
                    <p className="text-xs font-mono text-domo-cobalt">{c.referenceCode}</p>
                    <p className="font-semibold text-domo-deepblue dark:text-domo-softwhite">{c.title}</p>
                    <p className="text-xs text-secondary mt-1">
                      {ticketKindLabel[c.ticketKind]} · {complaintStatusLabel[c.status]}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-40 shrink-0" />
                </div>
              </Link>
            ))
          )}
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Encargos */}
        <section className="glass-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite flex items-center gap-2">
              <Package className="w-5 h-5 text-domo-cobalt" />
              Mis encargos
            </h3>
            <Link to="/app/seguridad" className="text-xs font-semibold text-domo-cobalt hover:underline">
              Ver todo →
            </Link>
          </div>
          <div className="space-y-2">
            {(home?.parcels ?? []).length === 0 ? (
              <p className="text-sm text-secondary py-6 text-center">No tienes encargos en conserjería.</p>
            ) : (
              home?.parcels.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-xl border border-domo-deepblue/10 dark:border-white/10 bg-domo-softwhite/30 dark:bg-white/5"
                >
                  <div className="flex justify-between gap-2">
                    <p className="font-semibold text-domo-deepblue dark:text-domo-softwhite">{p.carrier}</p>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${parcelStatusClass(p.status)}`}>
                      {parcelStatusLabel[p.status]}
                    </span>
                  </div>
                  <p className="text-sm text-secondary mt-1">{p.description}</p>
                  <p className="text-xs text-domo-cobalt mt-2">
                    {p.status === 'pending'
                      ? 'En conserjería — te avisaremos cuando esté listo para retirar'
                      : 'Listo para retirar en portería'}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Visitantes */}
        <section className="glass-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite flex items-center gap-2">
              <Users className="w-5 h-5 text-domo-cobalt" />
              Mis visitantes
            </h3>
            <Link to="/app/seguridad" className="text-xs font-semibold text-domo-cobalt hover:underline">
              Seguridad →
            </Link>
          </div>
          <div className="space-y-2">
            {(home?.visits ?? []).length === 0 ? (
              <p className="text-sm text-secondary py-6 text-center">
                No tienes visitas programadas.{' '}
                <button type="button" onClick={() => setVisitModalOpen(true)} className="text-domo-cobalt font-semibold">
                  Registrar una
                </button>
              </p>
            ) : (
              home?.visits.map((v) => (
                <div
                  key={v.id}
                  className="p-4 rounded-xl border border-domo-deepblue/10 dark:border-white/10 bg-domo-softwhite/30 dark:bg-white/5"
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-domo-deepblue dark:text-domo-softwhite">{v.visitorName}</p>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${visitStatusClass(v.status)}`}>
                      {visitStatusLabel[v.status]}
                    </span>
                  </div>
                  <p className="text-xs text-secondary mt-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatTime(v.expectedAt)}
                  </p>
                  {v.notes && <p className="text-xs text-secondary mt-1 italic">{v.notes}</p>}
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Avisos del edificio */}
      <section className="glass-panel p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-domo-cobalt" />
            Avisos del edificio
          </h3>
          <Link
            to="/app/comunidad"
            className="text-xs font-semibold text-domo-cobalt hover:underline flex items-center gap-1"
          >
            Comunidad <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(home?.announcements ?? []).length === 0 ? (
            <p className="text-sm text-secondary col-span-full py-4 text-center">Sin avisos recientes.</p>
          ) : (
            home?.announcements.map((a) => (
              <div
                key={a.id}
                className={`p-4 rounded-xl border ${
                  a.priority === 'urgent'
                    ? 'border-red-500/30 bg-red-500/5'
                    : 'border-domo-deepblue/10 dark:border-white/10'
                }`}
              >
                {a.pinned && (
                  <span className="text-[10px] font-bold uppercase text-domo-cobalt">Fijado</span>
                )}
                <p className="font-semibold text-domo-deepblue dark:text-domo-softwhite mt-1">{a.title}</p>
                <p className="text-sm text-secondary mt-1 line-clamp-2">{a.body}</p>
                <p className="text-[10px] text-secondary mt-2">
                  {a.authorName} · {formatTime(a.createdAt)}
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Marketplace vecinal */}
      <section className="glass-panel p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-domo-deepblue dark:text-domo-softwhite flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-domo-cobalt" />
            Vecinos venden
          </h3>
          <Link
            to="/app/marketplace"
            className="text-xs font-semibold text-domo-cobalt hover:underline flex items-center gap-1"
          >
            Marketplace <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(home?.marketplace ?? []).length === 0 ? (
            <p className="text-sm text-secondary col-span-full py-4 text-center">
              No hay publicaciones activas en tu edificio.
            </p>
          ) : (
            home?.marketplace.map((item) => (
              <Link
                key={item.id}
                to="/app/marketplace"
                className="p-4 rounded-xl border border-domo-deepblue/10 dark:border-white/10 hover:border-domo-cobalt/40 transition-colors block"
              >
                <p className="font-semibold text-domo-deepblue dark:text-domo-softwhite line-clamp-1">
                  {item.title}
                </p>
                <p className="text-lg font-bold text-domo-cobalt mt-1">{formatPrice(item.price)}</p>
                <p className="text-xs text-secondary mt-1">
                  {item.sellerName}
                  {item.unitNumber ? ` · Depto ${item.unitNumber}` : ''}
                </p>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* Accesos rápidos */}
      <section>
        <h3 className="text-sm font-medium text-domo-deepblue/60 dark:text-domo-softwhite/50 uppercase tracking-wider mb-4">
          Módulos
        </h3>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {modules.map((mod) => (
            <ModuleCard
              key={mod.id}
              module={mod}
              icon={moduleIcons[mod.id] ?? <Building2 className="w-6 h-6" />}
              path={modulePaths[mod.id] ?? '/app'}
            />
          ))}
        </div>
      </section>

      <VisitFormModal
        open={visitModalOpen}
        isAdmin={false}
        residents={[]}
        onClose={() => setVisitModalOpen(false)}
        onSaved={load}
      />
      <ResidentReservationModal
        open={reserveModalOpen}
        onClose={() => setReserveModalOpen(false)}
        onSaved={load}
      />
    </div>
  )
}
