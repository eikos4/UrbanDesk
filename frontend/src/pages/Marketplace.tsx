import {
  Eye,
  EyeOff,
  Package,
  Plus,
  Search,
  Shield,
  ShoppingBag,
  Tag,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { ListingDetailModal } from '../components/marketplace/ListingDetailModal'
import { ListingFormModal } from '../components/marketplace/ListingFormModal'
import { StatCard } from '../components/StatCard'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import type { ListingCategory, MarketplaceListing, MarketplaceStats } from '../types/marketplace'
import { categoryLabel, formatCLP, statusLabel } from '../types/marketplace'

type FilterTab = 'all' | 'mine' | 'moderation'

const inputClass =
  'w-full pl-10 pr-4 py-2.5 rounded-xl border border-domo-deepblue/10 bg-white dark:bg-domo-deepblue/20 outline-none focus:border-domo-cobalt text-domo-deepblue dark:text-white placeholder:text-domo-deepblue/40'

export function Marketplace() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'building'
  const isReception = user?.role === 'reception'
  const canPublish = user?.role === 'building' || user?.role === 'resident'

  const [stats, setStats] = useState<MarketplaceStats | null>(null)
  const [listings, setListings] = useState<MarketplaceListing[]>([])
  const [categories, setCategories] = useState<ListingCategory[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<ListingCategory | ''>('')
  const [filterTab, setFilterTab] = useState<FilterTab>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<MarketplaceListing | null>(null)
  const [detail, setDetail] = useState<MarketplaceListing | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const load = useCallback(() => {
    api.marketplace.stats().then(setStats).catch(() => {})
    const opts: Parameters<typeof api.marketplace.listings.list>[0] = {
      search: search || undefined,
      category: category || undefined,
    }
    if (filterTab === 'mine') {
      opts.mine = true
      opts.all = isAdmin
    } else if (filterTab === 'moderation') {
      opts.moderation = true
    }
    api.marketplace.listings.list(opts).then(setListings).catch(() => {})
  }, [search, category, filterTab, isAdmin])

  useEffect(() => {
    api.marketplace.categories().then(setCategories).catch(() => {})
  }, [])

  useEffect(() => {
    const t = setTimeout(load, search ? 300 : 0)
    return () => clearTimeout(t)
  }, [load, search])

  const openCreate = () => {
    setEditing(null)
    setModalOpen(true)
  }

  const openEdit = (item: MarketplaceListing) => {
    setDetailOpen(false)
    setEditing(item)
    setModalOpen(true)
  }

  const openDetail = (item: MarketplaceListing) => {
    setDetail(item)
    setDetailOpen(true)
    api.marketplace.listings
      .get(item.id)
      .then(setDetail)
      .catch(() => {})
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Marketplace</p>
        <p className="text-sm text-domo-deepblue/60 mt-1">
          {isReception
            ? `${user?.community ?? 'Edificio'} — catálogo entre vecinos (solo consulta y contacto)`
            : `${user?.community ?? 'Tu edificio'} — compra y vende entre vecinos`}
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Ofertas activas" value={stats.activeListings} icon={ShoppingBag} accent />
          {!isReception && (
            <StatCard label="Mis publicaciones" value={stats.myListings} icon={Package} />
          )}
          {isAdmin ? (
            <>
              <StatCard label="Vendidas" value={stats.soldCount} icon={Tag} />
              <StatCard label="Ocultas (mod.)" value={stats.hiddenCount} icon={EyeOff} />
            </>
          ) : (
            <>
              <StatCard label="Vendidas en edificio" value={stats.soldCount} icon={Tag} />
              <StatCard label="Valor en vitrina" value={formatCLP(stats.totalValue)} icon={Tag} />
            </>
          )}
        </div>
      )}

      {isAdmin && stats && (
        <p className="text-xs text-domo-deepblue/50 -mt-4">
          Valor total ofertas activas: {formatCLP(stats.totalValue)}
        </p>
      )}

      <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilterTab('all')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold ${
              filterTab === 'all' ? 'bg-domo-cobalt text-white' : 'text-domo-deepblue/70 hover:bg-domo-cobalt/10'
            }`}
          >
            Todas
          </button>
          {!isReception && (
            <button
              type="button"
              onClick={() => setFilterTab('mine')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold ${
                filterTab === 'mine'
                  ? 'bg-domo-cobalt text-white'
                  : 'text-domo-deepblue/70 hover:bg-domo-cobalt/10'
              }`}
            >
              Mis publicaciones
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => setFilterTab('moderation')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 ${
                filterTab === 'moderation'
                  ? 'bg-domo-cobalt text-white'
                  : 'text-domo-deepblue/70 hover:bg-domo-cobalt/10'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              Moderación
            </button>
          )}
        </div>
        <div className="flex flex-col sm:flex-row gap-3 flex-1 lg:max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-domo-cobalt/50" />
            <input
              type="search"
              placeholder="Buscar productos o servicios..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={inputClass}
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ListingCategory | '')}
            className="px-3 py-2.5 rounded-xl border border-domo-deepblue/10 bg-white dark:bg-domo-deepblue/20 text-sm outline-none focus:border-domo-cobalt text-domo-deepblue dark:text-white"
          >
            <option value="">Todas las categorías</option>
            {(categories.length ? categories : (['producto', 'servicio', 'comida', 'otro'] as ListingCategory[])).map(
              (c) => (
                <option key={c} value={c}>
                  {categoryLabel[c]}
                </option>
              )
            )}
          </select>
          {canPublish && (
            <button type="button" onClick={openCreate} className="btn-primary text-sm px-4 py-2.5 gap-1.5 shrink-0">
              <Plus className="w-4 h-4" />
              Publicar
            </button>
          )}
        </div>
      </div>

      {filterTab === 'moderation' && (
        <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 px-4 py-2 rounded-xl">
          Vista de moderación: todas las publicaciones del edificio, incluidas ocultas y vendidas. Puedes reactivar u
          ocultar desde el detalle.
        </p>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {listings.map((item) => (
          <article
            key={item.id}
            role="button"
            tabIndex={0}
            onClick={() => openDetail(item)}
            onKeyDown={(e) => e.key === 'Enter' && openDetail(item)}
            className={`glass-panel p-5 flex flex-col cursor-pointer hover:ring-2 hover:ring-domo-cobalt/30 transition-shadow ${
              item.status !== 'active' ? 'opacity-80' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[10px] font-bold uppercase text-domo-cobalt">
                {categoryLabel[item.category as ListingCategory] ?? item.category}
              </span>
              <span
                className={`text-[10px] font-bold flex items-center gap-1 ${
                  item.status === 'active'
                    ? 'text-emerald-600'
                    : item.status === 'hidden'
                      ? 'text-amber-600'
                      : 'text-domo-deepblue/50'
                }`}
              >
                {item.status === 'hidden' && <EyeOff className="w-3 h-3" />}
                {item.status === 'active' && <Eye className="w-3 h-3" />}
                {statusLabel[item.status]}
              </span>
            </div>
            <h3 className="font-bold text-domo-deepblue mt-2">{item.title}</h3>
            <p className="text-sm text-domo-deepblue/70 mt-1 line-clamp-2 flex-1">{item.description}</p>
            <p className="text-xl font-bold text-domo-cobalt mt-3">{formatCLP(item.price)}</p>
            <p className="text-xs text-domo-deepblue/50 mt-2">
              {item.sellerName}
              {item.unitNumber ? ` · Depto ${item.unitNumber}` : ''}
            </p>
            {item.status === 'active' && (
              <p className="text-xs font-semibold text-domo-cobalt mt-3">Ver detalle y contactar →</p>
            )}
          </article>
        ))}
      </div>

      {listings.length === 0 && (
        <p className="text-center py-16 text-domo-deepblue/50 glass-panel">
          No hay publicaciones
          {filterTab === 'mine' ? ' tuyas' : filterTab === 'moderation' ? ' en el edificio' : ''}.{' '}
          {canPublish && filterTab !== 'moderation' ? '¡Sé el primero en publicar!' : ''}
        </p>
      )}

      <ListingFormModal
        open={modalOpen}
        listing={editing}
        onClose={() => setModalOpen(false)}
        onSaved={load}
      />

      <ListingDetailModal
        open={detailOpen}
        listing={detail}
        onClose={() => setDetailOpen(false)}
        onEdit={openEdit}
        onUpdated={load}
      />
    </div>
  )
}
