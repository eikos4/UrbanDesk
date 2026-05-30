import { Building2, EyeOff, Search, ShoppingBag, Tag } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { StatCard } from '../../components/StatCard'
import { api } from '../../lib/api'
import type { Building } from '../../types/platform'
import type {
  ListingCategory,
  MarketplaceListingWithBuilding,
  PlatformMarketplaceStats,
} from '../../types/marketplace'
import { categoryLabel, formatCLP, statusLabel } from '../../types/marketplace'

export function PlatformMarketplace() {
  const [stats, setStats] = useState<PlatformMarketplaceStats | null>(null)
  const [buildings, setBuildings] = useState<Building[]>([])
  const [listings, setListings] = useState<MarketplaceListingWithBuilding[]>([])
  const [buildingId, setBuildingId] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')

  useEffect(() => {
    api.platform.marketplace.stats().then(setStats).catch(() => {})
    api.platform.buildings.list().then(setBuildings).catch(() => {})
  }, [])

  const load = useCallback(() => {
    api.platform.marketplace
      .listings({
        buildingId: buildingId || undefined,
        search: search || undefined,
        status: status || undefined,
        limit: 80,
      })
      .then(setListings)
      .catch(() => {})
  }, [buildingId, search, status])

  useEffect(() => {
    const t = setTimeout(load, search ? 300 : 0)
    return () => clearTimeout(t)
  }, [load, search])

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Marketplace global</p>
        <p className="text-sm text-domo-deepblue/60 mt-1">
          Vista de plataforma — publicaciones en todos los edificios (solo lectura)
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard label="Activas" value={stats.activeListings} icon={ShoppingBag} accent />
          <StatCard label="Vendidas" value={stats.soldCount} icon={Tag} />
          <StatCard label="Ocultas" value={stats.hiddenCount} icon={EyeOff} />
          <StatCard label="Edificios con ofertas" value={stats.buildingsActive} icon={Building2} />
          <StatCard label="Total publicaciones" value={stats.totalListings} icon={ShoppingBag} />
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-domo-cobalt/50" />
          <input
            type="search"
            placeholder="Buscar título, descripción o edificio..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-domo-deepblue/10 bg-white dark:bg-domo-deepblue/20 outline-none focus:border-domo-cobalt"
          />
        </div>
        <select
          value={buildingId}
          onChange={(e) => setBuildingId(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-domo-deepblue/10 text-sm min-w-[180px]"
        >
          <option value="">Todos los edificios</option>
          {buildings.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-domo-deepblue/10 text-sm"
        >
          <option value="">Todos los estados</option>
          <option value="active">Disponible</option>
          <option value="sold">Vendido</option>
          <option value="hidden">Oculto</option>
        </select>
      </div>

      <div className="glass-panel overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-domo-deepblue/10 text-left text-xs uppercase text-domo-deepblue/50">
              <th className="p-4">Publicación</th>
              <th className="p-4">Edificio</th>
              <th className="p-4">Vendedor</th>
              <th className="p-4">Precio</th>
              <th className="p-4">Estado</th>
            </tr>
          </thead>
          <tbody>
            {listings.map((item) => (
              <tr key={item.id} className="border-b border-domo-deepblue/5 hover:bg-domo-cobalt/5">
                <td className="p-4">
                  <p className="font-semibold text-domo-deepblue">{item.title}</p>
                  <p className="text-xs text-domo-deepblue/50 mt-0.5">
                    {categoryLabel[item.category as ListingCategory] ?? item.category}
                  </p>
                </td>
                <td className="p-4 text-domo-deepblue/80">{item.buildingName}</td>
                <td className="p-4">
                  {item.sellerName}
                  {item.unitNumber ? ` · ${item.unitNumber}` : ''}
                </td>
                <td className="p-4 font-bold text-domo-cobalt">{formatCLP(item.price)}</td>
                <td className="p-4">
                  <span
                    className={`text-xs font-bold ${
                      item.status === 'active' ? 'text-emerald-600' : 'text-domo-deepblue/50'
                    }`}
                  >
                    {statusLabel[item.status]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {listings.length === 0 && (
          <p className="text-center py-12 text-domo-deepblue/50">Sin publicaciones con estos filtros</p>
        )}
      </div>
    </div>
  )
}
