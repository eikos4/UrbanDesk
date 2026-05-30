import {
  Eye,
  EyeOff,
  Loader2,
  MessageCircle,
  Pencil,
  Phone,
  RotateCcw,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../lib/api'
import type { ListingCategory, MarketplaceListing } from '../../types/marketplace'
import { categoryLabel, formatCLP, statusLabel, whatsAppUrl } from '../../types/marketplace'

interface ListingDetailModalProps {
  open: boolean
  listing: MarketplaceListing | null
  onClose: () => void
  onEdit: (item: MarketplaceListing) => void
  onUpdated: () => void
}

export function ListingDetailModal({
  open,
  listing,
  onClose,
  onEdit,
  onUpdated,
}: ListingDetailModalProps) {
  const { user } = useAuth()
  const isAdmin = user?.role === 'building'
  const [busy, setBusy] = useState(false)

  if (!open || !listing) return null

  const isOwner = listing.sellerId === user?.id
  const canManage = isOwner || isAdmin
  const canContact = listing.status === 'active' && !!listing.contactPhone && !isOwner
  const wa = listing.contactPhone
    ? whatsAppUrl(
        listing.contactPhone,
        `Hola, vi tu publicación "${listing.title}" en el marketplace del edificio.`
      )
    : ''

  const runAction = async (fn: () => Promise<void>) => {
    setBusy(true)
    try {
      await fn()
      onUpdated()
      onClose()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl modal-panel shadow-2xl border border-domo-cobalt/15">
        <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b border-domo-deepblue/10 dark:border-white/10 bg-inherit">
          <div>
            <p className="text-[10px] font-bold uppercase text-domo-cobalt">
              {categoryLabel[listing.category as ListingCategory] ?? listing.category}
            </p>
            <h2 className="text-lg font-bold text-domo-deepblue">{listing.title}</h2>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-domo-cobalt/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-2xl font-bold text-domo-cobalt">{formatCLP(listing.price)}</p>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                listing.status === 'active'
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                  : 'bg-domo-deepblue/10 text-domo-deepblue/60'
              }`}
            >
              {statusLabel[listing.status]}
            </span>
          </div>

          {listing.description && (
            <p className="text-sm text-domo-deepblue/80 whitespace-pre-wrap">{listing.description}</p>
          )}

          <div className="glass-panel p-4 text-sm">
            <p className="font-semibold text-domo-deepblue">{listing.sellerName}</p>
            {listing.unitNumber && (
              <p className="text-domo-deepblue/60 mt-0.5">Depto {listing.unitNumber}</p>
            )}
            {listing.contactPhone && listing.status === 'active' && (
              <p className="text-domo-cobalt font-medium mt-2">{listing.contactPhone}</p>
            )}
          </div>

          {(canContact || (isOwner && listing.contactPhone && listing.status === 'active')) && (
            <div className="flex flex-wrap gap-2">
              <a
                href={`tel:${listing.contactPhone}`}
                className="flex-1 min-w-[120px] flex items-center justify-center gap-2 py-3 rounded-xl border border-domo-cobalt/30 font-semibold text-domo-cobalt hover:bg-domo-cobalt/10"
              >
                <Phone className="w-4 h-4" />
                Llamar
              </a>
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[120px] flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>
              )}
            </div>
          )}

          {canManage && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-domo-deepblue/10">
              {listing.status === 'active' && (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onEdit(listing)}
                    className="flex items-center gap-1.5 text-xs font-bold text-domo-cobalt hover:bg-domo-cobalt/10 px-3 py-2 rounded-lg"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Editar
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      runAction(() =>
                        api.marketplace.listings.update(listing.id, { status: 'sold' }).then(() => {})
                      )
                    }
                    className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 px-3 py-2 rounded-lg"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    Marcar vendido
                  </button>
                </>
              )}
              {isOwner && listing.status === 'sold' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runAction(() =>
                      api.marketplace.listings.update(listing.id, { status: 'active' }).then(() => {})
                    )
                  }
                  className="flex items-center gap-1.5 text-xs font-bold text-domo-cobalt px-3 py-2 rounded-lg hover:bg-domo-cobalt/10"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Volver a publicar
                </button>
              )}
              {isAdmin && listing.status !== 'active' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runAction(() =>
                      api.marketplace.listings.update(listing.id, { status: 'active' }).then(() => {})
                    )
                  }
                  className="flex items-center gap-1.5 text-xs font-bold text-domo-cobalt px-3 py-2 rounded-lg hover:bg-domo-cobalt/10"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Reactivar
                </button>
              )}
              {isAdmin && listing.status === 'active' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (!confirm('¿Ocultar esta publicación del marketplace?')) return
                    runAction(() =>
                      api.marketplace.listings.update(listing.id, { status: 'hidden' }).then(() => {})
                    )
                  }}
                  className="flex items-center gap-1.5 text-xs font-bold text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/30 px-3 py-2 rounded-lg"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  Ocultar
                </button>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (!confirm('¿Eliminar publicación permanentemente?')) return
                  runAction(() => api.marketplace.listings.delete(listing.id).then(() => {}))
                }}
                className="flex items-center gap-1.5 text-xs font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 px-3 py-2 rounded-lg ml-auto"
              >
                {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                Eliminar
              </button>
            </div>
          )}

          {!canManage && listing.status === 'active' && !listing.contactPhone && (
            <p className="text-xs text-domo-deepblue/50 text-center">
              El vendedor no dejó teléfono de contacto.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
