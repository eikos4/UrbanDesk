import {
  Building2,
  Home,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { ResidentFormModal } from '../components/residents/ResidentFormModal'
import { StatCard } from '../components/StatCard'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import type { Resident, ResidentsStats, Unit } from '../types/residents'

export function Residents() {
  const { user } = useAuth()
  const [stats, setStats] = useState<ResidentsStats | null>(null)
  const [residents, setResidents] = useState<Resident[]>([])
  const [units, setUnits] = useState<Unit[]>([])
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Resident | null>(null)
  const [newUnitNumber, setNewUnitNumber] = useState('')
  const [newUnitFloor, setNewUnitFloor] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.residents.stats().then(setStats).catch(() => {})
    api.residents.list(search || undefined).then(setResidents).catch(() => {})
    api.units.list().then(setUnits).catch(() => {})
  }, [search])

  useEffect(() => {
    const t = setTimeout(load, search ? 300 : 0)
    return () => clearTimeout(t)
  }, [load, search])

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (r: Resident) => {
    setEditing(r)
    setModalOpen(true)
  }

  const handleDelete = async (r: Resident) => {
    if (!confirm(`¿Eliminar a ${r.name}? Perderá acceso a la app.`)) return
    setBusy(true)
    try {
      await api.residents.delete(r.id)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al eliminar')
    } finally {
      setBusy(false)
    }
  }

  const handleAddUnit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newUnitNumber.trim()) return
    setBusy(true)
    try {
      await api.units.create({
        number: newUnitNumber.trim(),
        floor: newUnitFloor ? Number(newUnitFloor) : null,
      })
      setNewUnitNumber('')
      setNewUnitFloor('')
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al crear unidad')
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteUnit = async (u: Unit) => {
    if (!confirm(`¿Eliminar unidad ${u.number}?`)) return
    try {
      await api.units.delete(u.id)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'No se pudo eliminar')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Módulo residentes</p>
        <p className="text-sm text-domo-deepblue/60 mt-1">
          {user?.community ?? 'Tu edificio'} — directorio y unidades
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total residentes" value={stats.total} icon={Users} accent />
          <StatCard label="Activos" value={stats.active} icon={UserPlus} />
          <StatCard label="Con unidad" value={stats.unitsAssigned} icon={Home} />
          <StatCard
            label="Capacidad"
            value={`${stats.unitsAssigned}/${stats.unitsTotal}`}
            icon={Building2}
          />
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-domo-cobalt/50" />
              <input
                type="search"
                placeholder="Buscar por nombre, correo o depto..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-domo-deepblue/10 bg-white outline-none focus:border-domo-cobalt"
              />
            </div>
            <button type="button" onClick={openCreate} className="btn-primary text-sm px-4 py-2.5 gap-1.5 shrink-0">
              <Plus className="w-4 h-4" />
              Nuevo residente
            </button>
          </div>

          <div className="glass-panel overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-domo-deepblue/10 bg-domo-softwhite/80">
                  <th className="text-left px-4 py-3 font-bold text-domo-deepblue">Residente</th>
                  <th className="text-left px-4 py-3 font-bold text-domo-deepblue hidden sm:table-cell">Unidad</th>
                  <th className="text-left px-4 py-3 font-bold text-domo-deepblue hidden md:table-cell">Contacto</th>
                  <th className="text-left px-4 py-3 font-bold text-domo-deepblue">Estado</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {residents.map((r) => (
                  <tr key={r.id} className="border-b border-domo-deepblue/5 hover:bg-domo-cobalt/[0.03]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-domo-deepblue">{r.name}</p>
                      <p className="text-xs text-domo-deepblue/50">{r.email}</p>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      {r.unitNumber ? (
                        <span className="font-medium text-domo-cobalt">Depto {r.unitNumber}</span>
                      ) : (
                        <span className="text-domo-deepblue/40">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-domo-deepblue/70">
                      {r.phone || r.emergencyContact || '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs font-bold ${r.active ? 'text-emerald-600' : 'text-red-600'}`}
                      >
                        {r.active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(r)}
                          className="p-2 rounded-lg hover:bg-domo-cobalt/10 text-domo-cobalt"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDelete(r)}
                          className="p-2 rounded-lg hover:bg-red-500/10 text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {residents.length === 0 && (
              <p className="text-center py-10 text-domo-deepblue/50">No hay residentes registrados.</p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="glass-panel p-5">
            <h3 className="font-bold text-domo-deepblue flex items-center gap-2">
              <Home className="w-5 h-5 text-domo-cobalt" />
              Unidades
            </h3>
            <p className="text-xs text-domo-deepblue/50 mt-1 mb-4">
              Departamentos y espacios del edificio
            </p>
            <form onSubmit={handleAddUnit} className="flex gap-2 mb-4">
              <input
                placeholder="Nº depto"
                value={newUnitNumber}
                onChange={(e) => setNewUnitNumber(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg border border-domo-deepblue/10 text-sm outline-none focus:border-domo-cobalt"
              />
              <input
                placeholder="Piso"
                type="number"
                value={newUnitFloor}
                onChange={(e) => setNewUnitFloor(e.target.value)}
                className="w-16 px-2 py-2 rounded-lg border border-domo-deepblue/10 text-sm outline-none focus:border-domo-cobalt"
              />
              <button
                type="submit"
                disabled={busy}
                className="px-3 py-2 rounded-lg bg-domo-cobalt text-white text-sm font-semibold"
              >
                +
              </button>
            </form>
            <ul className="space-y-2 max-h-[320px] overflow-y-auto">
              {units.map((u) => (
                <li
                  key={u.id}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-domo-softwhite border border-domo-deepblue/5"
                >
                  <div>
                    <span className="font-semibold text-domo-deepblue">{u.number}</span>
                    {u.floor != null && (
                      <span className="text-xs text-domo-deepblue/50 ml-2">Piso {u.floor}</span>
                    )}
                    <p className="text-[10px] text-domo-cobalt">{u.residentCount} residente(s)</p>
                  </div>
                  {u.residentCount === 0 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteUnit(u)}
                      className="text-red-500 hover:bg-red-50 p-1 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {units.length === 0 && (
              <p className="text-xs text-center text-domo-deepblue/50 py-4">Agrega la primera unidad.</p>
            )}
          </div>
        </div>
      </div>

      <ResidentFormModal
        open={modalOpen}
        resident={editing}
        units={units}
        onClose={() => setModalOpen(false)}
        onSaved={load}
      />
    </div>
  )
}
