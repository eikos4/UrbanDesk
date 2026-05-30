import { Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { ListingCategory, ListingFormData, MarketplaceListing } from '../../types/marketplace'

const emptyForm = (): ListingFormData => ({
  title: '',
  description: '',
  price: 0,
  category: 'producto',
  contactPhone: '',
})

interface ListingFormModalProps {
  open: boolean
  listing: MarketplaceListing | null
  onClose: () => void
  onSaved: () => void
}

export function ListingFormModal({ open, listing, onClose, onSaved }: ListingFormModalProps) {
  const isEdit = !!listing
  const [form, setForm] = useState<ListingFormData>(emptyForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    if (listing) {
      setForm({
        title: listing.title,
        description: listing.description,
        price: listing.price,
        category: listing.category as ListingCategory,
        contactPhone: listing.contactPhone,
      })
    } else {
      setForm(emptyForm())
    }
  }, [open, listing])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (isEdit) {
        await api.marketplace.listings.update(listing!.id, form)
      } else {
        await api.marketplace.listings.create(form)
      }
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl modal-panel shadow-2xl border border-domo-cobalt/15">
        <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b border-domo-deepblue/10 dark:border-white/10 bg-inherit">
          <h2 className="text-lg font-bold text-domo-deepblue">
            {isEdit ? 'Editar publicación' : 'Nueva publicación'}
          </h2>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-domo-cobalt/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
          )}
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Título</span>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Descripción</span>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt resize-none"
            />
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Precio (CLP)</span>
              <input
                type="number"
                required
                min={0}
                value={form.price || ''}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Categoría</span>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as ListingCategory })
                }
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              >
                <option value="producto">Producto</option>
                <option value="servicio">Servicio</option>
                <option value="comida">Comida</option>
                <option value="otro">Otro</option>
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Teléfono contacto</span>
            <input
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              placeholder="+569..."
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border font-semibold">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary py-3 justify-center">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : isEdit ? 'Guardar' : 'Publicar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
