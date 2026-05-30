import {
  AlertTriangle,
  Car,
  Clock,
  LogOut,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { SessionFormModal } from '../components/parking/SessionFormModal'
import { StatCard } from '../components/StatCard'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import type {
  ParkingAssignment,
  ParkingDeskPayload,
  ParkingMyPayload,
  ParkingSession,
  ParkingSpot,
  ParkingZone,
  PlateBlacklistEntry,
  SessionFormData,
  Vehicle,
  VehicleFormData,
} from '../types/parking'
import {
  sessionStatusLabel,
  sessionTypeLabel,
  spotStatusLabel,
  spotTypeLabel,
} from '../types/parking'

type StaffTab = 'desk' | 'spots' | 'sessions' | 'vehicles' | 'admin'
type ResidentTab = 'my' | 'vehicles'

function formatDuration(minutes?: number) {
  if (minutes == null) return '—'
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

function formatTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
  } catch {
    return '—'
  }
}

export function Parking() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'building'
  const isStaff = user?.role === 'building' || user?.role === 'reception'
  const isResident = user?.role === 'resident'

  const [staffTab, setStaffTab] = useState<StaffTab>('desk')
  const [residentTab, setResidentTab] = useState<ResidentTab>('my')
  const [desk, setDesk] = useState<ParkingDeskPayload | null>(null)
  const [myData, setMyData] = useState<ParkingMyPayload | null>(null)
  const [spots, setSpots] = useState<ParkingSpot[]>([])
  const [sessions, setSessions] = useState<ParkingSession[]>([])
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [zones, setZones] = useState<ParkingZone[]>([])
  const [assignments, setAssignments] = useState<ParkingAssignment[]>([])
  const [blacklist, setBlacklist] = useState<PlateBlacklistEntry[]>([])
  const [sessionModal, setSessionModal] = useState(false)
  const [vehicleForm, setVehicleForm] = useState<VehicleFormData>({ plate: '', label: '' })
  const [blacklistPlate, setBlacklistPlate] = useState('')
  const [spotFilter, setSpotFilter] = useState<string>('visitor')
  const [busy, setBusy] = useState(false)

  const loadDesk = useCallback(() => {
    if (!isStaff) return
    api.parking.desk().then(setDesk).catch(() => {})
  }, [isStaff])

  const loadMy = useCallback(() => {
    if (!isResident) return
    api.parking.my().then(setMyData).catch(() => {})
  }, [isResident])

  const loadSpots = useCallback(() => {
    api.parking.spots
      .list(spotFilter ? { spotType: spotFilter } : undefined)
      .then(setSpots)
      .catch(() => {})
  }, [spotFilter])

  const loadSessions = useCallback(() => {
    api.parking.sessions.list({ limit: 80 }).then(setSessions).catch(() => {})
  }, [])

  const loadVehicles = useCallback(() => {
    api.parking.vehicles.list().then(setVehicles).catch(() => {})
  }, [])

  const loadAdmin = useCallback(() => {
    if (!isAdmin) return
    api.parking.zones.list().then(setZones).catch(() => {})
    api.parking.assignments.list().then(setAssignments).catch(() => {})
    api.parking.blacklist.list().then(setBlacklist).catch(() => {})
  }, [isAdmin])

  const load = useCallback(() => {
    loadDesk()
    loadMy()
    loadSpots()
    loadSessions()
    loadVehicles()
    loadAdmin()
  }, [loadDesk, loadMy, loadSpots, loadSessions, loadVehicles, loadAdmin])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    loadSpots()
  }, [loadSpots])

  const handleSessionCreate = async (data: SessionFormData) => {
    await api.parking.sessions.create(data)
    load()
  }

  const handleSessionExit = async (id: string) => {
    setBusy(true)
    try {
      await api.parking.sessions.update(id, { status: 'completed' })
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!vehicleForm.plate.trim()) return
    setBusy(true)
    try {
      await api.parking.vehicles.create(vehicleForm)
      setVehicleForm({ plate: '', label: '' })
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteVehicle = async (id: string) => {
    if (!confirm('¿Eliminar vehículo?')) return
    setBusy(true)
    try {
      await api.parking.vehicles.delete(id)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const handleAddBlacklist = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!blacklistPlate.trim()) return
    setBusy(true)
    try {
      await api.parking.blacklist.create({ plate: blacklistPlate })
      setBlacklistPlate('')
      loadAdmin()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const spotClass = (s: ParkingSpot) => {
    if (s.activeSessionPlate || s.status === 'occupied') {
      return 'bg-red-500/15 border-red-500/30 text-red-700 dark:text-red-300'
    }
    if (s.status === 'reserved') {
      return 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-300'
    }
    if (s.status === 'out_of_service') {
      return 'bg-domo-deepblue/10 border-domo-deepblue/20 opacity-60'
    }
    return 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
  }

  if (isResident) {
    const vehiclesList = myData?.vehicles ?? []
    return (
      <div className="space-y-6">
        <div className="flex gap-2 border-b border-domo-deepblue/10 pb-2">
          {(['my', 'vehicles'] as ResidentTab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setResidentTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                residentTab === t ? 'bg-domo-cobalt text-white' : 'hover:bg-domo-deepblue/10'
              }`}
            >
              {t === 'my' ? 'Mis plazas' : 'Mis vehículos'}
            </button>
          ))}
        </div>

        {residentTab === 'my' && (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              {(myData?.assignments ?? []).map((a) => (
                <div key={a.id} className="glass-panel p-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-domo-cobalt" />
                    <span className="font-semibold text-lg">{a.spotCode}</span>
                  </div>
                  <p className="text-sm text-domo-deepblue/70 dark:text-domo-softwhite/60 mt-1">
                    Unidad {a.unitNumber} · desde {a.activeFrom}
                  </p>
                </div>
              ))}
              {(myData?.assignments ?? []).length === 0 && (
                <p className="text-sm text-domo-deepblue/60 col-span-2">
                  No tienes plazas fijas asignadas en este edificio.
                </p>
              )}
            </div>
            {(myData?.activeSessions ?? []).length > 0 && (
              <div className="glass-panel p-4">
                <h3 className="font-medium mb-2">Vehículos dentro ahora</h3>
                {myData!.activeSessions.map((s) => (
                  <p key={s.id} className="text-sm">
                    {s.plate} {s.spotCode ? `· ${s.spotCode}` : ''}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        {residentTab === 'vehicles' && (
          <div className="space-y-4">
            <form onSubmit={handleAddVehicle} className="glass-panel p-4 flex flex-wrap gap-3 items-end">
              <div>
                <label className="block text-xs font-medium mb-1">Patente</label>
                <input
                  className="rounded-lg border px-3 py-2 uppercase w-32"
                  value={vehicleForm.plate}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, plate: e.target.value.toUpperCase() })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Descripción</label>
                <input
                  className="rounded-lg border px-3 py-2 w-40"
                  value={vehicleForm.label}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, label: e.target.value })}
                  placeholder="Auto familiar"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-lg bg-domo-cobalt text-white text-sm"
              >
                Agregar
              </button>
            </form>
            <ul className="space-y-2">
              {vehiclesList.map((v) => (
                <li key={v.id} className="glass-panel p-4 flex justify-between items-center">
                  <div>
                    <span className="font-mono font-semibold">{v.plate}</span>
                    {v.isPrimary && (
                      <span className="ml-2 text-xs bg-domo-cobalt/15 text-domo-cobalt px-2 py-0.5 rounded">
                        Principal
                      </span>
                    )}
                    {v.label && <p className="text-sm text-domo-deepblue/60">{v.label}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteVehicle(v.id)}
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    )
  }

  const stats = desk?.stats

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-domo-deepblue/10 pb-2">
        {(
          [
            ['desk', 'Operación'],
            ['spots', 'Plazas'],
            ['sessions', 'Historial'],
            ['vehicles', 'Vehículos'],
            ...(isAdmin ? [['admin', 'Administración'] as const] : []),
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setStaffTab(id as StaffTab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              staffTab === id ? 'bg-domo-cobalt text-white' : 'hover:bg-domo-deepblue/10'
            }`}
          >
            {label}
          </button>
        ))}
        {isStaff && (
          <button
            type="button"
            onClick={() => setSessionModal(true)}
            className="ml-auto flex items-center gap-1 px-4 py-2 rounded-lg bg-domo-cobalt text-white text-sm"
          >
            <Plus className="w-4 h-4" />
            Ingreso vehículo
          </button>
        )}
      </div>

      {staffTab === 'desk' && stats && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Plazas visita libres"
              value={`${stats.visitorSpotsFree}/${stats.visitorSpotsTotal}`}
              icon={MapPin}
            />
            <StatCard
              label="Vehículos dentro"
              value={String(stats.vehiclesInside)}
              icon={Car}
            />
            <StatCard
              label="Sesiones hoy"
              value={String(stats.sessionsToday)}
              icon={Clock}
            />
            <StatCard
              label="Tiempo excedido"
              value={String(stats.overdueSessions)}
              icon={AlertTriangle}
              accent={stats.overdueSessions > 0}
            />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-panel p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Car className="w-4 h-4" />
                Vehículos en edificio
              </h3>
              <ul className="space-y-2 max-h-80 overflow-y-auto">
                {(desk?.activeSessions ?? []).map((s) => (
                  <li
                    key={s.id}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      s.isOverdue ? 'border-amber-500/40 bg-amber-500/5' : 'border-domo-deepblue/10'
                    }`}
                  >
                    <div>
                      <span className="font-mono font-semibold">{s.plate}</span>
                      {s.spotCode && (
                        <span className="ml-2 text-sm text-domo-cobalt">{s.spotCode}</span>
                      )}
                      <p className="text-xs text-domo-deepblue/60 mt-0.5">
                        {sessionTypeLabel[s.sessionType]}
                        {s.unitNumber ? ` · Depto ${s.unitNumber}` : ''}
                        {s.driverName ? ` · ${s.driverName}` : ''}
                      </p>
                      <p className="text-xs text-domo-deepblue/50">
                        Ingreso {formatTime(s.entryAt)} · {formatDuration(s.minutesInside)}
                        {s.isOverdue && ' · ⚠ Excede tiempo'}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleSessionExit(s.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-domo-deepblue/10 text-sm hover:bg-domo-deepblue/20"
                    >
                      <LogOut className="w-4 h-4" />
                      Salida
                    </button>
                  </li>
                ))}
                {(desk?.activeSessions ?? []).length === 0 && (
                  <p className="text-sm text-domo-deepblue/60">No hay vehículos dentro.</p>
                )}
              </ul>
            </div>

            <div className="glass-panel p-4">
              <h3 className="font-semibold mb-3">Mapa plazas visita</h3>
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {(desk?.visitorSpots ?? []).map((s) => (
                  <div
                    key={s.id}
                    title={s.activeSessionPlate ? `Ocupada: ${s.activeSessionPlate}` : spotStatusLabel[s.status]}
                    className={`text-center py-2 px-1 rounded-lg border text-xs font-mono ${spotClass(s)}`}
                  >
                    {s.code}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {staffTab === 'spots' && (
        <div className="space-y-4">
          <div className="flex gap-2 flex-wrap">
            {['visitor', 'resident', 'ev', 'motorcycle', 'disabled', 'staff'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSpotFilter(t)}
                className={`px-3 py-1 rounded-full text-sm ${
                  spotFilter === t ? 'bg-domo-cobalt text-white' : 'bg-domo-deepblue/10'
                }`}
              >
                {spotTypeLabel[t as keyof typeof spotTypeLabel]}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2">
            {spots.map((s) => (
              <div
                key={s.id}
                className={`p-3 rounded-lg border text-center ${spotClass(s)}`}
              >
                <div className="font-mono font-semibold">{s.code}</div>
                <div className="text-[10px] mt-1 opacity-80">{spotStatusLabel[s.status]}</div>
                {s.assignedUnitNumber && (
                  <div className="text-[10px]">Dpto {s.assignedUnitNumber}</div>
                )}
                {s.activeSessionPlate && (
                  <div className="text-[10px] font-mono">{s.activeSessionPlate}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {staffTab === 'sessions' && (
        <div className="glass-panel overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-domo-deepblue/10 text-left">
                <th className="p-3">Patente</th>
                <th className="p-3">Plaza</th>
                <th className="p-3">Tipo</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Ingreso</th>
                <th className="p-3">Salida</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id} className="border-b border-domo-deepblue/5">
                  <td className="p-3 font-mono">{s.plate}</td>
                  <td className="p-3">{s.spotCode ?? '—'}</td>
                  <td className="p-3">{sessionTypeLabel[s.sessionType]}</td>
                  <td className="p-3">{sessionStatusLabel[s.status]}</td>
                  <td className="p-3">{formatTime(s.entryAt)}</td>
                  <td className="p-3">{s.exitAt ? formatTime(s.exitAt) : '—'}</td>
                  <td className="p-3">
                    {s.status === 'active' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleSessionExit(s.id)}
                        className="text-domo-cobalt text-xs hover:underline"
                      >
                        Registrar salida
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {staffTab === 'vehicles' && (
        <ul className="space-y-2">
          {vehicles.map((v) => (
            <li key={v.id} className="glass-panel p-4 flex justify-between">
              <div>
                <span className="font-mono font-semibold">{v.plate}</span>
                <span className="text-sm text-domo-deepblue/60 ml-2">
                  {v.residentName} · {v.unitNumber}
                </span>
                {v.label && <p className="text-xs text-domo-deepblue/50">{v.label}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}

      {staffTab === 'admin' && isAdmin && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="glass-panel p-4 space-y-3">
            <h3 className="font-semibold">Asignaciones plaza ↔ depto</h3>
            <ul className="space-y-2 text-sm">
              {assignments.map((a) => (
                <li key={a.id} className="flex justify-between border-b border-domo-deepblue/5 pb-2">
                  <span>
                    <strong>{a.spotCode}</strong> → Unidad {a.unitNumber}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-domo-deepblue/50">
              Zonas: {zones.map((z) => z.name).join(', ') || '—'}
            </p>
          </div>
          <div className="glass-panel p-4">
            <h3 className="font-semibold mb-3">Lista negra de patentes</h3>
            <form onSubmit={handleAddBlacklist} className="flex gap-2 mb-3">
              <input
                className="flex-1 rounded-lg border px-3 py-2 uppercase"
                placeholder="Patente"
                value={blacklistPlate}
                onChange={(e) => setBlacklistPlate(e.target.value.toUpperCase())}
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm">
                Bloquear
              </button>
            </form>
            <ul className="space-y-1 text-sm">
              {blacklist.map((b) => (
                <li key={b.id} className="flex justify-between">
                  <span className="font-mono">{b.plate}</span>
                  <span className="text-domo-deepblue/50">{b.reason || '—'}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <SessionFormModal
        open={sessionModal}
        onClose={() => setSessionModal(false)}
        onSubmit={handleSessionCreate}
        visitorSpots={desk?.visitorSpots ?? []}
      />
    </div>
  )
}
