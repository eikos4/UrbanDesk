import { LayoutGrid, Plus, Search, Table2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { BuildingCardsCarousel } from '../../components/platform/BuildingCardsCarousel'
import { BuildingFormModal } from '../../components/platform/BuildingFormModal'
import { BuildingMetricsDrawer } from '../../components/platform/BuildingMetricsDrawer'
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

type ViewMode = 'cards' | 'table'

export function PlatformBuildings() {
  const [buildings, setBuildings] = useState<Building[]>([])
  const [plans, setPlans] = useState<PlanDefinition[]>([])
  const [modules, setModules] = useState<ModuleDefinition[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<BuildingStatus | 'all'>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Building | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [metricsBuilding, setMetricsBuilding] = useState<Building | null>(null)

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
          <div className="flex rounded-lg border border-domo-deepblue/10 overflow-hidden ml-auto sm:ml-0">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'cards'
                  ? 'bg-domo-cobalt text-white'
                  : 'bg-white text-domo-deepblue hover:bg-domo-cobalt/5'
              }`}
              aria-pressed={viewMode === 'cards'}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Tarjetas
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'table'
                  ? 'bg-domo-cobalt text-white'
                  : 'bg-white text-domo-deepblue hover:bg-domo-cobalt/5'
              }`}
              aria-pressed={viewMode === 'table'}
            >
              <Table2 className="w-3.5 h-3.5" />
              Tabla
            </button>
          </div>
          <button type="button" onClick={openCreate} className="btn-primary text-sm px-4 py-2 gap-1.5">
            <Plus className="w-4 h-4" />
            Nuevo edificio
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel py-16 text-center text-domo-deepblue/50">
          {buildings.length === 0 ? 'No hay edificios. Crea el primero.' : 'Sin resultados para este filtro.'}
        </div>
      ) : viewMode === 'cards' ? (
        <BuildingCardsCarousel
          buildings={filtered}
          planLabels={planLabels}
          statusLabels={statusLabels}
          statusStyles={statusStyles}
          onEdit={openEdit}
          onDelete={handleDelete}
          onViewMetrics={setMetricsBuilding}
          deletingId={deletingId}
        />
      ) : (
        <div className="glass-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-domo-deepblue/10 bg-domo-softwhite/80">
                  <th className="text-left px-5 py-3 font-bold text-domo-deepblue">Edificio</th>
                  <th className="text-left px-5 py-3 font-bold text-domo-deepblue">Ciudad</th>
                  <th className="text-left px-5 py-3 font-bold text-domo-deepblue">Plan</th>
                  <th className="text-left px-5 py-3 font-bold text-domo-deepblue">Estado</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-domo-deepblue/5 hover:bg-domo-cobalt/[0.03] cursor-pointer transition-colors"
                    onClick={() => openEdit(b)}
                  >
                    <td className="px-5 py-4 font-semibold text-domo-deepblue">{b.name}</td>
                    <td className="px-5 py-4 text-domo-deepblue/70">{b.city}</td>
                    <td className="px-5 py-4 text-domo-cobalt font-medium">{planLabels[b.plan] ?? b.plan}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-md text-xs font-bold border ${statusStyles[b.status]}`}
                      >
                        {statusLabels[b.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <BuildingFormModal
        open={modalOpen}
        building={editing}
        plans={plans}
        modules={modules}
        onClose={() => setModalOpen(false)}
        onSaved={load}
      />

      <BuildingMetricsDrawer building={metricsBuilding} onClose={() => setMetricsBuilding(null)} />
    </div>
  )
}
