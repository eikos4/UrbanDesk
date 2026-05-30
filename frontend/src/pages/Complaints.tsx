import {
  AlertTriangle,
  ChevronRight,
  MessageSquare,
  MessageSquareWarning,
  Plus,
  Timer,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { ComplaintFormModal } from '../components/complaints/ComplaintFormModal'
import { TicketAttachments } from '../components/maintenance/TicketAttachments'
import { StatCard } from '../components/StatCard'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import type {
  Complaint,
  ComplaintFormData,
  ComplaintStats,
  TicketAttachment,
  TicketEvent,
} from '../types/complaints'
import {
  complaintCategoryLabel,
  complaintStatusLabel,
  ticketKindLabel,
} from '../types/complaints'
import type { TicketStatus } from '../types/maintenance'

function statusClass(s: TicketStatus) {
  switch (s) {
    case 'open':
      return 'bg-amber-500/15 text-amber-700'
    case 'in_progress':
    case 'waiting_vendor':
      return 'bg-domo-cobalt/15 text-domo-cobalt'
    case 'resolved':
    case 'closed':
      return 'bg-emerald-500/15 text-emerald-700'
    case 'cancelled':
      return 'bg-domo-deepblue/10'
    default:
      return ''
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

export function Complaints() {
  const { user } = useAuth()
  const isStaff = user?.role === 'building' || user?.role === 'reception'
  const isResident = user?.role === 'resident'

  const [stats, setStats] = useState<ComplaintStats | null>(null)
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [filter, setFilter] = useState<string>('active')
  const [selected, setSelected] = useState<Complaint | null>(null)
  const [events, setEvents] = useState<TicketEvent[]>([])
  const [attachments, setAttachments] = useState<TicketAttachment[]>([])
  const [comment, setComment] = useState('')
  const [adminResponse, setAdminResponse] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const reloadAttachments = useCallback(async (id: string) => {
    const list = await api.complaints.attachments.list(id, true).catch(() => [])
    setAttachments(list)
  }, [])

  const load = useCallback(() => {
    api.complaints.stats().then(setStats).catch(() => {})
    api.complaints
      .list(filter === 'all' ? undefined : filter === 'active' ? undefined : { status: filter })
      .then((list) => {
        if (filter === 'active') {
          setComplaints(list.filter((c) => !['closed', 'cancelled', 'resolved'].includes(c.status)))
        } else {
          setComplaints(list)
        }
      })
      .catch(() => {})
  }, [filter])

  useEffect(() => {
    load()
  }, [load])

  const openDetail = async (c: Complaint) => {
    setSelected(c)
    setAdminResponse(c.adminResponse ?? '')
    const ev = await api.complaints.events(c.id).catch(() => [])
    setEvents(ev)
    await reloadAttachments(c.id)
  }

  const handleCreate = async (data: ComplaintFormData) => {
    const created = await api.complaints.create(data)
    load()
    openDetail(created)
  }

  const handleStatus = async (status: TicketStatus) => {
    if (!selected) return
    setBusy(true)
    try {
      await api.complaints.update(selected.id, { status, adminResponse: adminResponse || undefined })
      load()
      const c = await api.complaints.get(selected.id)
      if (c) openDetail(c)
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
      await api.complaints.addComment(selected.id, comment.trim())
      setComment('')
      setEvents(await api.complaints.events(selected.id))
    } finally {
      setBusy(false)
    }
  }

  const pageTitle = isResident ? 'Mis reclamos' : 'Reclamos de residentes'
  const pageSubtitle = isResident
    ? 'Registre reclamos, sugerencias o felicitaciones y haga seguimiento con número de caso'
    : 'Gestión de reclamos y sugerencias del edificio'

  return (
    <div className="space-y-6">
      <div className="glass-panel p-5 border-domo-cobalt/20">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <MessageSquareWarning className="w-5 h-5 text-domo-cobalt" />
          {pageTitle}
        </h2>
        <p className="text-sm text-domo-deepblue/60 mt-1">{pageSubtitle}</p>
        {(isResident || isStaff) && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-domo-cobalt text-white text-sm"
          >
            <Plus className="w-4 h-4" />
            {isResident ? 'Nuevo reclamo' : 'Registrar en nombre de residente'}
          </button>
        )}
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <StatCard label="Total" value={stats.total} icon={MessageSquareWarning} />
          <StatCard label="Recibidos" value={stats.open} icon={MessageSquare} />
          <StatCard label="En gestión" value={stats.inProgress} icon={Timer} />
          <StatCard label="Resueltos" value={stats.resolved} icon={MessageSquare} />
          <StatCard label="Sugerencias" value={stats.suggestions} icon={MessageSquare} />
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[
          ['active', 'Activos'],
          ['open', 'Recibidos'],
          ['in_progress', 'En revisión'],
          ['resolved', 'Resueltos'],
          ['all', 'Todos'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`px-3 py-1.5 rounded-full text-sm ${
              filter === id ? 'bg-domo-cobalt text-white' : 'bg-domo-deepblue/10'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-2">
          {complaints.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => openDetail(c)}
              className={`w-full text-left glass-panel p-4 hover:border-domo-cobalt/30 ${
                selected?.id === c.id ? 'border-domo-cobalt/50' : ''
              }`}
            >
              <div className="flex justify-between gap-2">
                <div>
                  <p className="text-xs font-mono text-domo-cobalt">{c.referenceCode}</p>
                  <p className="font-semibold">{c.title}</p>
                  <p className="text-xs text-domo-deepblue/60 mt-1 line-clamp-1">{c.description}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-domo-deepblue/10">
                      {ticketKindLabel[c.ticketKind]}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusClass(c.status)}`}>
                      {complaintStatusLabel[c.status]}
                    </span>
                    {c.complaintCategory && (
                      <span className="text-xs text-domo-deepblue/50">
                        {complaintCategoryLabel[c.complaintCategory]}
                      </span>
                    )}
                  </div>
                  {c.slaBreached && (
                    <span className="inline-flex items-center gap-1 text-xs text-red-600 mt-2">
                      <AlertTriangle className="w-3 h-3" />
                      Plazo vencido
                    </span>
                  )}
                </div>
                <ChevronRight className="w-5 h-5 opacity-40 shrink-0" />
              </div>
            </button>
          ))}
          {complaints.length === 0 && (
            <p className="text-sm text-center p-8 glass-panel text-domo-deepblue/60">
              No hay reclamos en este filtro. Use &quot;Nuevo reclamo&quot; para comenzar.
            </p>
          )}
        </div>

        <div className="lg:col-span-2">
          {selected ? (
            <div className="glass-panel p-5 space-y-4 sticky top-4">
              <div>
                <p className="text-xs font-mono text-domo-cobalt">{selected.referenceCode}</p>
                <h3 className="font-bold text-lg">{selected.title}</h3>
              </div>
              <p className="text-sm">{selected.description}</p>

              {selected.adminResponse && (
                <div className="rounded-lg bg-domo-cobalt/10 p-3 text-sm">
                  <p className="text-xs font-medium text-domo-cobalt mb-1">Respuesta administración</p>
                  <p>{selected.adminResponse}</p>
                </div>
              )}

              {selected.dueAt && !['closed', 'cancelled', 'resolved'].includes(selected.status) && (
                <p className={`text-xs ${selected.slaBreached ? 'text-red-600 font-medium' : 'text-domo-deepblue/60'}`}>
                  Plazo respuesta: {formatDue(selected.dueAt)}
                </p>
              )}

              <TicketAttachments
                ticketId={selected.id}
                attachments={attachments}
                onChange={() => reloadAttachments(selected.id)}
                canDelete={isResident || isStaff}
                source="complaints"
              />

              {isStaff && (
                <>
                  <div>
                    <label className="text-xs font-medium block mb-1">Respuesta a residente</label>
                    <textarea
                      className="w-full rounded-lg border px-3 py-2 text-sm min-h-[70px]"
                      value={adminResponse}
                      onChange={(e) => setAdminResponse(e.target.value)}
                      placeholder="Mensaje visible para el residente…"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(['in_progress', 'resolved', 'closed'] as TicketStatus[]).map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatus(s)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-domo-deepblue/10"
                      >
                        {complaintStatusLabel[s]}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {isResident && selected.status === 'open' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleStatus('cancelled')}
                  className="text-xs text-red-600 hover:underline"
                >
                  Cancelar reclamo
                </button>
              )}

              <div>
                <h4 className="text-sm font-medium mb-2">Historial</h4>
                <ul className="space-y-2 max-h-40 overflow-y-auto text-sm">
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
                <button type="submit" disabled={busy} className="px-3 py-2 rounded-lg bg-domo-cobalt text-white text-sm">
                  Enviar
                </button>
              </form>
            </div>
          ) : (
            <div className="glass-panel p-8 text-center text-sm text-domo-deepblue/60">
              Seleccione un reclamo para ver detalle, fotos y respuestas.
            </div>
          )}
        </div>
      </div>

      <ComplaintFormModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={handleCreate} />
    </div>
  )
}
