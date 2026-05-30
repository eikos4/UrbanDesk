import {
  AlertTriangle,
  ChevronRight,
  Clock,
  MessageSquare,
  Paperclip,
  Plus,
  Timer,
  Wrench,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { SlaConfigPanel } from '../components/maintenance/SlaConfigPanel'
import { TicketAttachments } from '../components/maintenance/TicketAttachments'
import { TicketFormModal } from '../components/maintenance/TicketFormModal'
import { StatCard } from '../components/StatCard'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import type {
  MaintenanceStats,
  MaintenanceTicket,
  TicketAttachment,
  TicketEvent,
  TicketFormData,
  TicketStatus,
  Vendor,
} from '../types/maintenance'
import { categoryLabel, priorityLabel, statusLabel } from '../types/maintenance'

const statusFilters: { id: TicketStatus | 'all' | 'active'; label: string }[] = [
  { id: 'active', label: 'Activos' },
  { id: 'open', label: 'Abiertos' },
  { id: 'in_progress', label: 'En curso' },
  { id: 'waiting_vendor', label: 'Esperando proveedor' },
  { id: 'resolved', label: 'Resueltos' },
  { id: 'all', label: 'Todos' },
]

function priorityClass(p: MaintenanceTicket['priority']) {
  switch (p) {
    case 'urgent':
      return 'bg-red-500/15 text-red-700 dark:text-red-300'
    case 'high':
      return 'bg-orange-500/15 text-orange-700 dark:text-orange-300'
    case 'medium':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
    default:
      return 'bg-domo-deepblue/10 text-domo-deepblue/70'
  }
}

function formatDue(iso: string | null) {
  if (!iso) return '—'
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

function slaBadge(t: MaintenanceTicket) {
  if (t.slaBreached) {
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/15 text-red-700 dark:text-red-300">
        SLA vencido
      </span>
    )
  }
  if (t.slaWarning) {
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300">
        SLA por vencer
      </span>
    )
  }
  return null
}

function statusClass(s: TicketStatus) {
  switch (s) {
    case 'open':
      return 'bg-amber-500/15 text-amber-700'
    case 'in_progress':
      return 'bg-domo-cobalt/15 text-domo-cobalt'
    case 'waiting_vendor':
      return 'bg-purple-500/15 text-purple-700'
    case 'resolved':
      return 'bg-emerald-500/15 text-emerald-700'
    case 'closed':
      return 'bg-domo-deepblue/10'
    case 'cancelled':
      return 'bg-red-500/10 text-red-600'
    default:
      return ''
  }
}

export function Maintenance() {
  const { user } = useAuth()
  const isStaff = user?.role === 'building' || user?.role === 'reception'
  const isAdmin = user?.role === 'building'

  const [stats, setStats] = useState<MaintenanceStats | null>(null)
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([])
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [filter, setFilter] = useState<string>('active')
  const [selected, setSelected] = useState<MaintenanceTicket | null>(null)
  const [events, setEvents] = useState<TicketEvent[]>([])
  const [comment, setComment] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [attachments, setAttachments] = useState<TicketAttachment[]>([])
  const [busy, setBusy] = useState(false)

  const reloadAttachments = useCallback(async (ticketId: string) => {
    const list = await api.maintenance.attachments.list(ticketId, true).catch(() => [])
    setAttachments(list)
  }, [])

  const load = useCallback(() => {
    api.maintenance.stats().then(setStats).catch(() => {})
    const statusParam =
      filter === 'all' ? undefined : filter === 'active' ? undefined : filter
    api.maintenance.tickets
      .list(statusParam ? { status: statusParam } : undefined)
      .then((list) => {
        if (filter === 'active') {
          setTickets(
            list.filter((t) => !['closed', 'cancelled', 'resolved'].includes(t.status))
          )
        } else {
          setTickets(list)
        }
      })
      .catch(() => {})
    if (isStaff) api.vendors.list().then(setVendors).catch(() => {})
  }, [filter, isStaff])

  useEffect(() => {
    load()
  }, [load])

  const openDetail = async (t: MaintenanceTicket) => {
    setSelected(t)
    const ev = await api.maintenance.tickets.events(t.id).catch(() => [])
    setEvents(ev)
    await reloadAttachments(t.id)
  }

  const handleCreate = async (data: TicketFormData) => {
    await api.maintenance.tickets.create(data)
    load()
  }

  const handleStatus = async (id: string, status: TicketStatus) => {
    setBusy(true)
    try {
      await api.maintenance.tickets.update(id, { status })
      load()
      if (selected?.id === id) {
        const t = await api.maintenance.tickets.get(id)
        if (t) {
          setSelected(t)
          setEvents(await api.maintenance.tickets.events(id))
        }
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const handleAssignVendor = async (ticketId: string, vendorId: string) => {
    setBusy(true)
    try {
      await api.maintenance.tickets.update(ticketId, {
        vendorId: vendorId || null,
        status: vendorId ? 'waiting_vendor' : undefined,
      })
      load()
      if (selected?.id === ticketId) {
        const t = await api.maintenance.tickets.get(ticketId)
        if (t) {
          setSelected(t)
          setEvents(await api.maintenance.tickets.events(ticketId))
        }
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selected || !comment.trim()) return
    setBusy(true)
    try {
      await api.maintenance.tickets.addComment(selected.id, comment.trim())
      setComment('')
      setEvents(await api.maintenance.tickets.events(selected.id))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      {stats && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
            <StatCard label="Abiertos" value={stats.open} icon={Wrench} />
            <StatCard label="En curso" value={stats.inProgress} icon={Clock} />
            <StatCard label="Esperando proveedor" value={stats.waitingVendor} icon={AlertTriangle} />
            <StatCard
              label="SLA vencido"
              value={stats.slaOverdue}
              icon={Timer}
              accent={stats.slaOverdue > 0}
            />
            <StatCard
              label="SLA alerta"
              value={stats.slaWarning}
              icon={AlertTriangle}
              accent={stats.slaWarning > 0}
            />
            <StatCard
              label="Urgentes"
              value={stats.urgentOpen}
              icon={AlertTriangle}
              accent={stats.urgentOpen > 0}
            />
            <StatCard label="Resueltos (mes)" value={stats.resolvedThisMonth} icon={Wrench} />
          </div>

          {isStaff && stats.slaAlerts.length > 0 && (
            <div className="glass-panel p-4 border-amber-500/30">
              <h3 className="text-sm font-semibold text-amber-800 dark:text-amber-200 mb-2 flex items-center gap-2">
                <Timer className="w-4 h-4" />
                Alertas SLA activas
              </h3>
              <ul className="space-y-2">
                {stats.slaAlerts.map((a) => (
                  <li key={a.id} className="flex justify-between text-sm">
                    <button
                      type="button"
                      className="text-left hover:text-domo-cobalt"
                      onClick={() => {
                        const t = tickets.find((x) => x.id === a.id)
                        if (t) openDetail(t)
                        else api.maintenance.tickets.get(a.id).then((t) => t && openDetail(t))
                      }}
                    >
                      {a.title}
                      {a.unitNumber ? ` · ${a.unitNumber}` : ''}
                    </button>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        a.slaBreached
                          ? 'bg-red-500/15 text-red-700'
                          : 'bg-amber-500/15 text-amber-700'
                      }`}
                    >
                      {a.slaBreached ? 'Vencido' : 'Por vencer'} · {formatDue(a.dueAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {isAdmin && <SlaConfigPanel />}

      <div className="flex flex-wrap items-center gap-2">
        {statusFilters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 rounded-full text-sm ${
              filter === f.id ? 'bg-domo-cobalt text-white' : 'bg-domo-deepblue/10'
            }`}
          >
            {f.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="ml-auto flex items-center gap-1 px-4 py-2 rounded-lg bg-domo-cobalt text-white text-sm"
        >
          <Plus className="w-4 h-4" />
          Nuevo reporte
        </button>
        {isAdmin && (
          <Link
            to="/app/proveedores"
            className="px-4 py-2 rounded-lg border border-domo-cobalt text-domo-cobalt text-sm"
          >
            Proveedores →
          </Link>
        )}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-2">
          {tickets.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => openDetail(t)}
              className={`w-full text-left glass-panel p-4 hover:border-domo-cobalt/30 transition-colors ${
                selected?.id === t.id ? 'border-domo-cobalt/50' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{t.title}</p>
                  <p className="text-xs text-domo-deepblue/60 mt-1 line-clamp-1">{t.description}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusClass(t.status)}`}>
                      {statusLabel[t.status]}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${priorityClass(t.priority)}`}>
                      {priorityLabel[t.priority]}
                    </span>
                    <span className="text-xs text-domo-deepblue/50">{categoryLabel[t.category]}</span>
                    {t.unitNumber && (
                      <span className="text-xs text-domo-deepblue/50">Depto {t.unitNumber}</span>
                    )}
                    {slaBadge(t)}
                    {(t.attachmentCount ?? 0) > 0 && (
                      <span className="text-xs flex items-center gap-0.5 text-domo-deepblue/50">
                        <Paperclip className="w-3 h-3" />
                        {t.attachmentCount}
                      </span>
                    )}
                  </div>
                  {t.dueAt && !['closed', 'cancelled', 'resolved'].includes(t.status) && (
                    <div className="mt-2">
                      <div className="h-1 rounded-full bg-domo-deepblue/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            t.slaBreached
                              ? 'bg-red-500'
                              : t.slaWarning
                                ? 'bg-amber-500'
                                : 'bg-domo-cobalt'
                          }`}
                          style={{ width: `${Math.min(100, t.slaPercentElapsed ?? 0)}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-domo-deepblue/50 mt-0.5">
                        Vence: {formatDue(t.dueAt)}
                      </p>
                    </div>
                  )}
                </div>
                <ChevronRight className="w-5 h-5 shrink-0 opacity-40" />
              </div>
            </button>
          ))}
          {tickets.length === 0 && (
            <p className="text-sm text-domo-deepblue/60 p-8 text-center glass-panel">
              No hay tickets en este filtro.
            </p>
          )}
        </div>

        <div className="lg:col-span-2">
          {selected ? (
            <div className="glass-panel p-5 space-y-4 sticky top-4">
              <h3 className="font-bold text-lg">{selected.title}</h3>
              <p className="text-sm text-domo-deepblue/80">{selected.description}</p>
              <div className="text-xs space-y-1 text-domo-deepblue/60">
                {selected.reporterName && <p>Reportado por: {selected.reporterName}</p>}
                {selected.vendorName && <p>Proveedor: {selected.vendorName}</p>}
                {selected.locationDetail && <p>Ubicación: {selected.locationDetail}</p>}
                {selected.dueAt && !['closed', 'cancelled', 'resolved'].includes(selected.status) && (
                  <p className={selected.slaBreached ? 'text-red-600 font-medium' : ''}>
                    Plazo SLA: {formatDue(selected.dueAt)}
                    {selected.slaBreached && ' · VENCIDO'}
                    {selected.slaWarning && !selected.slaBreached && ' · Por vencer'}
                  </p>
                )}
              </div>

              {selected.dueAt && !['closed', 'cancelled', 'resolved'].includes(selected.status) && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Tiempo SLA consumido</span>
                    <span>{Math.round(selected.slaPercentElapsed ?? 0)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-domo-deepblue/10 overflow-hidden">
                    <div
                      className={`h-full ${
                        selected.slaBreached
                          ? 'bg-red-500'
                          : selected.slaWarning
                            ? 'bg-amber-500'
                            : 'bg-domo-cobalt'
                      }`}
                      style={{ width: `${Math.min(100, selected.slaPercentElapsed ?? 0)}%` }}
                    />
                  </div>
                </div>
              )}

              <TicketAttachments
                ticketId={selected.id}
                attachments={attachments}
                onChange={() => reloadAttachments(selected.id)}
                canUpload
                canDelete={isStaff || user?.role === 'resident'}
              />

              {isStaff && (
                <>
                  <div>
                    <label className="text-xs font-medium block mb-1">Asignar proveedor</label>
                    <select
                      className="w-full rounded-lg border px-3 py-2 text-sm"
                      value={selected.vendorId ?? ''}
                      disabled={busy}
                      onChange={(e) => handleAssignVendor(selected.id, e.target.value)}
                    >
                      <option value="">Sin proveedor</option>
                      {vendors.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({categoryLabel[v.category]})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(
                      ['in_progress', 'waiting_vendor', 'resolved', 'closed'] as TicketStatus[]
                    ).map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={busy || selected.status === s}
                        onClick={() => handleStatus(selected.id, s)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-domo-deepblue/10 hover:bg-domo-cobalt/20 disabled:opacity-40"
                      >
                        {statusLabel[s]}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {user?.role === 'resident' && selected.status === 'open' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleStatus(selected.id, 'cancelled')}
                  className="text-xs text-red-600 hover:underline"
                >
                  Cancelar reporte
                </button>
              )}

              <div>
                <h4 className="text-sm font-medium flex items-center gap-1 mb-2">
                  <MessageSquare className="w-4 h-4" />
                  Historial
                </h4>
                <ul className="space-y-2 max-h-48 overflow-y-auto text-sm">
                  {events.map((ev) => (
                    <li key={ev.id} className="border-l-2 border-domo-cobalt/30 pl-3">
                      <p>{ev.message}</p>
                      <p className="text-xs text-domo-deepblue/50">
                        {ev.actorName} · {new Date(ev.createdAt).toLocaleString('es-CL')}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <form onSubmit={handleComment} className="flex gap-2">
                <input
                  className="flex-1 rounded-lg border px-3 py-2 text-sm"
                  placeholder="Agregar comentario…"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="px-3 py-2 rounded-lg bg-domo-cobalt text-white text-sm"
                >
                  Enviar
                </button>
              </form>
            </div>
          ) : (
            <div className="glass-panel p-8 text-center text-sm text-domo-deepblue/60">
              Selecciona un ticket para ver detalle y acciones.
            </div>
          )}
        </div>
      </div>

      <TicketFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
        isStaff={isStaff}
      />
    </div>
  )
}
