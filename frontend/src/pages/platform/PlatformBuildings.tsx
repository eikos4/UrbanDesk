import { Building2, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { BuildingFormModal } from '../../components/platform/BuildingFormModal'
import { api } from '../../lib/api'
import type {
  Building,
  BuildingStatus,
  ModuleDefinition,
  PlanDefinition,
} from '../../types/platform'

const statusStyles: Record<BuildingStatus, string> = {
  active: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/25',
  trial: 'bg-amber-500/10 text-amber-700 border-amber-500/25',
  suspended: 'bg-red-500/10 text-red-700 border-red-500/25',
}

const statusLabels: Record<BuildingStatus, string> = {
  active: 'Activo',
  trial: 'Trial',
  suspended: 'Suspendido',
}

const planLabels: Record<string, string> = {
  resident: 'Residente',
  smart: 'Smart',
  enterprise: 'Enterprise',
}

export function PlatformBuildings() {
  const [buildings, setBuildings] = useState<Building[]>([])
  const [plans, setPlans] = useState<PlanDefinition[]>([])
  const [modules, setModules] = useState<ModuleDefinition[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<BuildingStatus | 'all'>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Building | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const load = useCallback(() => {
    api.platform.buildings.list().then(setBuildings).catch(() => {})
  }, [])

  useEffect(() => {
    load()
    api.platform.plans().then((r) => {
      setPlans(r.plans)
      setModules(r.modules)
    }).catch(() => {})
  }, [load])

  const filtered = useMemo(() => {
    return buildings.filter((b) => {
      const matchSearch =
        search === '' ||
        b.name.toLowerCase().includes(search.toLowerCase()) ||
        b.city.toLowerCase().includes(search.toLowerCase())
      const matchStatus = filter === 'all' || b.status === filter
      return matchSearch && matchStatus
    })
  }, [buildings, search, filter])

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (b: Building) => {
    setEditing(b)
    setModalOpen(true)
  }

  const handleDelete = async (b: Building) => {
    if (!confirm(`¿Eliminar "${b.name}"? Esta acción no se puede deshacer.`)) return
    setDeletingId(b.id)
    try {
      await api.platform.buildings.delete(b.id)
      load()
    } catch {
      alert('No se pudo eliminar el edificio')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-domo-cobalt/50" />
          <input
            type="search"
            placeholder="Buscar edificio o ciudad..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-domo-deepblue/10 bg-white text-domo-deepblue outline-none focus:border-domo-cobalt focus:ring-2 focus:ring-domo-cobalt/15"
          />
        </div>
        <div className="flex gap-2 flex-wrap items-center">
          {(['all', 'active', 'trial', 'suspended'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                filter === s
                  ? 'bg-domo-cobalt text-white border-domo-cobalt'
                  : 'bg-white text-domo-deepblue border-domo-deepblue/10 hover:border-domo-cobalt/30'
              }`}
            >
              {s === 'all' ? 'Todos' : statusLabels[s]}
            </button>
          ))}
          <button type="button" onClick={openCreate} className="btn-primary text-sm px-4 py-2 gap-1.5 ml-auto sm:ml-2">
            <Plus className="w-4 h-4" />
            Nuevo edificio
          </button>
        </div>
      </div>

      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-domo-deepblue/10 bg-domo-softwhite/80">
                <th className="text-left px-5 py-3 font-bold text-domo-deepblue">Edificio</th>
                <th className="text-left px-5 py-3 font-bold text-domo-deepblue hidden md:table-cell">Ciudad</th>
                <th className="text-left px-5 py-3 font-bold text-domo-deepblue hidden lg:table-cell">Unidades</th>
                <th className="text-left px-5 py-3 font-bold text-domo-deepblue">Plan</th>
                <th className="text-left px-5 py-3 font-bold text-domo-deepblue">Estado</th>
                <th className="text-left px-5 py-3 font-bold text-domo-deepblue hidden xl:table-cell">Módulos</th>
                <th className="px-5 py-3 text-right font-bold text-domo-deepblue">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr
                  key={b.id}
                  className="border-b border-domo-deepblue/5 hover:bg-domo-cobalt/[0.03] transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-domo-cobalt/10 flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5 text-domo-cobalt" />
                      </div>
                      <div>
                        <p className="font-semibold text-domo-deepblue">{b.name}</p>
                        <p className="text-xs text-domo-deepblue/50">{b.adminEmail || '—'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-domo-deepblue/70 hidden md:table-cell">{b.city}</td>
                  <td className="px-5 py-4 hidden lg:table-cell">
                    <span className="text-domo-deepblue">{b.units}</span>
                    <span className="text-domo-deepblue/40 text-xs ml-1">({b.residents} res.)</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="font-medium text-domo-cobalt">{planLabels[b.plan] ?? b.plan}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-md text-xs font-bold border ${statusStyles[b.status]}`}
                    >
                      {statusLabels[b.status]}
                    </span>
                  </td>
                  <td className="px-5 py-4 hidden xl:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {b.modules.slice(0, 3).map((m) => (
                        <span
                          key={m}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-domo-cobalt/10 text-domo-cobalt font-medium"
                        >
                          {m}
                        </span>
                      ))}
                      {b.modules.length > 3 && (
                        <span className="text-[10px] text-domo-deepblue/50">+{b.modules.length - 3}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(b)}
                        className="p-2 rounded-lg hover:bg-domo-cobalt/10 text-domo-cobalt"
                        aria-label="Editar"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(b)}
                        disabled={deletingId === b.id}
                        className="p-2 rounded-lg hover:bg-red-500/10 text-red-600 disabled:opacity-50"
                        aria-label="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <p className="text-center py-12 text-domo-deepblue/50">
            {buildings.length === 0 ? 'No hay edificios. Crea el primero.' : 'Sin resultados para este filtro.'}
          </p>
        )}
      </div>

      <BuildingFormModal
        open={modalOpen}
        building={editing}
        plans={plans}
        modules={modules}
        onClose={() => setModalOpen(false)}
        onSaved={load}
      />
    </div>
  )
}
