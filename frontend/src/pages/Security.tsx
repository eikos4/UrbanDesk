import {
  ClipboardList,
  KeyRound,
  LogIn,
  LogOut,
  Plus,
  Shield,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { AccessPassFormModal } from '../components/security/AccessPassFormModal'
import { VisitFormModal } from '../components/security/VisitFormModal'
import { StatCard } from '../components/StatCard'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import type { Resident } from '../types/residents'
import type { AccessPass, LogFormData, SecurityLog, SecurityStats, VisitRequest } from '../types/security'
import { passTypeLabel as passLabels, visitStatusLabel as visitLabels } from '../types/security'

type Tab = 'visits' | 'access' | 'logs'

export function Security() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'building'
  const [tab, setTab] = useState<Tab>('visits')
  const [stats, setStats] = useState<SecurityStats | null>(null)
  const [visits, setVisits] = useState<VisitRequest[]>([])
  const [passes, setPasses] = useState<AccessPass[]>([])
  const [logs, setLogs] = useState<SecurityLog[]>([])
  const [residents, setResidents] = useState<Resident[]>([])
  const [visitModalOpen, setVisitModalOpen] = useState(false)
  const [passModalOpen, setPassModalOpen] = useState(false)
  const [logForm, setLogForm] = useState<LogFormData>({ eventType: 'incident', message: '' })
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.security.stats().then(setStats).catch(() => {})
    api.security.visits.list().then(setVisits).catch(() => {})
    api.security.access.list().then(setPasses).catch(() => {})
    api.security.logs.list().then(setLogs).catch(() => {})
    if (isAdmin) api.residents.list().then(setResidents).catch(() => {})
  }, [isAdmin])

  useEffect(() => {
    load()
  }, [load])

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

  const handleTogglePass = async (p: AccessPass) => {
    setBusy(true)
    try {
      await api.security.access.update(p.id, { active: !p.active })
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!logForm.message.trim()) return
    setBusy(true)
    try {
      await api.security.logs.create(logForm)
      setLogForm({ eventType: 'incident', message: '' })
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const tabs: { id: Tab; label: string; icon: typeof Shield }[] = [
    { id: 'visits', label: 'Visitas', icon: Users },
    { id: 'access', label: 'Accesos', icon: KeyRound },
    { id: 'logs', label: 'Bitácora', icon: ClipboardList },
  ]

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Seguridad</p>
        <p className="text-sm text-domo-deepblue/60 mt-1">
          {user?.community ?? 'Tu edificio'} — visitas, pases y bitácora
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard label="Visitas hoy" value={stats.visitsToday} icon={Users} accent />
          <StatCard label="Esperadas" value={stats.visitsExpected} icon={UserCheck} />
          <StatCard label="En edificio" value={stats.visitsCheckedIn} icon={LogIn} />
          <StatCard label="Pases activos" value={stats.activePasses} icon={KeyRound} />
          <StatCard label="Eventos hoy" value={stats.logsToday} icon={ClipboardList} />
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-domo-deepblue/10 pb-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              tab === id
                ? 'bg-domo-cobalt text-white'
                : 'text-domo-deepblue/70 hover:bg-domo-cobalt/10'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'visits' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setVisitModalOpen(true)}
              className="btn-primary text-sm px-4 py-2.5 gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Registrar visita
            </button>
          </div>
          <div className="glass-panel overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-domo-deepblue/10 bg-domo-softwhite/80">
                  <th className="text-left px-4 py-3 font-bold">Visitante</th>
                  <th className="text-left px-4 py-3 font-bold hidden sm:table-cell">Anfitrión</th>
                  <th className="text-left px-4 py-3 font-bold">Horario</th>
                  <th className="text-left px-4 py-3 font-bold">Estado</th>
                  {isAdmin && <th className="px-4 py-3" />}
                </tr>
              </thead>
              <tbody>
                {visits.map((v) => (
                  <tr key={v.id} className="border-b border-domo-deepblue/5">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-domo-deepblue">{v.visitorName}</p>
                      {v.documentId && (
                        <p className="text-xs text-domo-deepblue/50">{v.documentId}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-domo-deepblue/70">
                      {v.hostName ?? '—'}
                      {v.unitNumber && (
                        <span className="text-xs block text-domo-cobalt">Depto {v.unitNumber}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {new Date(v.expectedAt).toLocaleString('es-CL', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-bold text-domo-cobalt">
                        {visitLabels[v.status]}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3">
                        {v.status === 'expected' && (
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              disabled={busy}
                              title="Ingreso"
                              onClick={() => handleVisitAction(v.id, 'checked_in')}
                              className="p-2 rounded-lg hover:bg-emerald-500/10 text-emerald-600"
                            >
                              <LogIn className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              title="Denegar"
                              onClick={() => handleVisitAction(v.id, 'denied')}
                              className="p-2 rounded-lg hover:bg-red-500/10 text-red-600"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                        {v.status === 'checked_in' && (
                          <button
                            type="button"
                            disabled={busy}
                            title="Salida"
                            onClick={() => handleVisitAction(v.id, 'checked_out')}
                            className="p-2 rounded-lg hover:bg-domo-cobalt/10 text-domo-cobalt ml-auto flex"
                          >
                            <LogOut className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {visits.length === 0 && (
              <p className="text-center py-10 text-domo-deepblue/50">No hay visitas registradas.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'access' && (
        <div className="space-y-4">
          {isAdmin && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPassModalOpen(true)}
                className="btn-primary text-sm px-4 py-2.5 gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Nuevo pase
              </button>
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            {passes.map((p) => (
              <div
                key={p.id}
                className={`glass-panel p-5 ${!p.active ? 'opacity-60' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-domo-deepblue">{p.label}</p>
                    <p className="text-xs text-domo-cobalt mt-1">
                      {passLabels[p.passType]} · {p.code}
                    </p>
                    {p.residentName && (
                      <p className="text-xs text-domo-deepblue/60 mt-1">
                        {p.residentName}
                        {p.unitNumber ? ` · Depto ${p.unitNumber}` : ''}
                      </p>
                    )}
                    {p.validUntil && (
                      <p className="text-[10px] text-domo-deepblue/50 mt-2">
                        Válido hasta {p.validUntil}
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-xs font-bold shrink-0 ${p.active ? 'text-emerald-600' : 'text-red-600'}`}
                  >
                    {p.active ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleTogglePass(p)}
                    className="mt-3 text-xs font-bold text-domo-cobalt hover:underline"
                  >
                    {p.active ? 'Desactivar' : 'Activar'}
                  </button>
                )}
              </div>
            ))}
          </div>
          {passes.length === 0 && (
            <p className="text-center py-10 text-domo-deepblue/50 glass-panel">
              No hay pases de acceso configurados.
            </p>
          )}
        </div>
      )}

      {tab === 'logs' && (
        <div className="grid lg:grid-cols-3 gap-6">
          {isAdmin && (
            <form onSubmit={handleAddLog} className="glass-panel p-5 space-y-4 h-fit">
              <h3 className="font-bold text-domo-deepblue flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-domo-cobalt" />
                Nuevo registro
              </h3>
              <select
                value={logForm.eventType}
                onChange={(e) => setLogForm({ ...logForm, eventType: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-domo-deepblue/10 text-sm outline-none focus:border-domo-cobalt"
              >
                <option value="incident">Incidente</option>
                <option value="access">Acceso</option>
                <option value="visit">Visita</option>
                <option value="patrol">Ronda</option>
              </select>
              <textarea
                required
                rows={3}
                placeholder="Descripción del evento..."
                value={logForm.message}
                onChange={(e) => setLogForm({ ...logForm, message: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-domo-deepblue/10 text-sm outline-none focus:border-domo-cobalt resize-none"
              />
              <button type="submit" disabled={busy} className="w-full btn-primary py-2.5 text-sm justify-center">
                Registrar
              </button>
            </form>
          )}
          <ul className={`space-y-2 ${isAdmin ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
            {logs.map((log) => (
              <li key={log.id} className="glass-panel px-4 py-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-domo-cobalt">
                      {log.eventType}
                    </span>
                    <p className="text-sm text-domo-deepblue mt-1">{log.message}</p>
                    <p className="text-xs text-domo-deepblue/50 mt-1">
                      {log.actorName} · {new Date(log.createdAt).toLocaleString('es-CL')}
                    </p>
                  </div>
                </div>
              </li>
            ))}
            {logs.length === 0 && (
              <p className="text-center py-10 text-domo-deepblue/50 glass-panel">
                La bitácora está vacía.
              </p>
            )}
          </ul>
        </div>
      )}

      <VisitFormModal
        open={visitModalOpen}
        isAdmin={!!isAdmin}
        residents={residents}
        onClose={() => setVisitModalOpen(false)}
        onSaved={load}
      />
      {isAdmin && (
        <AccessPassFormModal
          open={passModalOpen}
          residents={residents}
          onClose={() => setPassModalOpen(false)}
          onSaved={load}
        />
      )}
    </div>
  )
}
