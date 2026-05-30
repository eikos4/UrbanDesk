import { Mail, Pencil, Phone, Plus, Trash2, Truck, User } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { VendorFormModal } from '../components/maintenance/VendorFormModal'
import { StatCard } from '../components/StatCard'
import { api } from '../lib/api'
import type { Vendor, VendorFormData, VendorStats, VendorCategory } from '../types/maintenance'
import { categoryLabel } from '../types/maintenance'

export function Vendors() {
  const [stats, setStats] = useState<VendorStats | null>(null)
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [categoryFilter, setCategoryFilter] = useState<string>('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Vendor | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.vendors.stats().then(setStats).catch(() => {})
    api.vendors
      .list({ all: true, category: categoryFilter || undefined })
      .then(setVendors)
      .catch(() => {})
  }, [categoryFilter])

  useEffect(() => {
    load()
  }, [load])

  const handleSubmit = async (data: VendorFormData) => {
    if (editing) {
      await api.vendors.update(editing.id, data)
    } else {
      await api.vendors.create(data)
    }
    load()
  }

  const handleDelete = async (v: Vendor) => {
    if (!confirm(`¿Eliminar ${v.name}?`)) return
    setBusy(true)
    try {
      await api.vendors.delete(v.id)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const categories = Object.keys(categoryLabel) as VendorCategory[]

  return (
    <div className="space-y-6">
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <StatCard label="Total proveedores" value={stats.total} icon={Truck} />
          <StatCard label="Activos" value={stats.active} icon={Truck} accent />
          <div className="glass-panel p-4 col-span-2 sm:col-span-1">
            <p className="text-xs text-domo-deepblue/60 mb-2">Por rubro</p>
            <ul className="text-sm space-y-1">
              {stats.byCategory.slice(0, 4).map((c) => (
                <li key={c.category} className="flex justify-between">
                  <span>{categoryLabel[c.category]}</span>
                  <span className="font-mono">{c.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2 items-center">
        <button
          type="button"
          onClick={() => setCategoryFilter('')}
          className={`px-3 py-1 rounded-full text-sm ${!categoryFilter ? 'bg-domo-cobalt text-white' : 'bg-domo-deepblue/10'}`}
        >
          Todos
        </button>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategoryFilter(c)}
            className={`px-3 py-1 rounded-full text-sm ${
              categoryFilter === c ? 'bg-domo-cobalt text-white' : 'bg-domo-deepblue/10'
            }`}
          >
            {categoryLabel[c]}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setEditing(null)
            setModalOpen(true)
          }}
          className="ml-auto flex items-center gap-1 px-4 py-2 rounded-lg bg-domo-cobalt text-white text-sm"
        >
          <Plus className="w-4 h-4" />
          Nuevo proveedor
        </button>
        <Link to="/app/mantenimiento" className="text-sm text-domo-cobalt hover:underline">
          Ver tickets →
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {vendors.map((v) => (
          <div
            key={v.id}
            className={`glass-panel p-5 ${!v.active ? 'opacity-60' : ''}`}
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-lg">{v.name}</h3>
                <span className="text-xs bg-domo-cobalt/10 text-domo-cobalt px-2 py-0.5 rounded-full">
                  {categoryLabel[v.category]}
                </span>
                {!v.active && (
                  <span className="ml-2 text-xs text-red-600">Inactivo</span>
                )}
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(v)
                    setModalOpen(true)
                  }}
                  className="p-2 rounded-lg hover:bg-domo-deepblue/10"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDelete(v)}
                  className="p-2 rounded-lg hover:bg-red-500/10 text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="mt-3 space-y-1 text-sm text-domo-deepblue/70">
              {v.contactName && (
                <p className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  {v.contactName}
                </p>
              )}
              {v.phone && (
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  {v.phone}
                </p>
              )}
              {v.email && (
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  {v.email}
                </p>
              )}
            </div>
            {(v.openTicketsCount ?? 0) > 0 && (
              <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                {v.openTicketsCount} ticket(s) activo(s)
              </p>
            )}
            {v.notes && <p className="mt-2 text-xs text-domo-deepblue/50">{v.notes}</p>}
          </div>
        ))}
      </div>

      <VendorFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        editing={editing}
      />
    </div>
  )
}
