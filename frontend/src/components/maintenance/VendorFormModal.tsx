import { Truck, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Vendor, VendorFormData, VendorCategory } from '../../types/maintenance'
import { categoryLabel } from '../../types/maintenance'

interface Props {
  open: boolean
  onClose: () => void
  onSubmit: (data: VendorFormData) => Promise<void>
  editing?: Vendor | null
}

const categories = Object.keys(categoryLabel) as VendorCategory[]

export function VendorFormModal({ open, onClose, onSubmit, editing }: Props) {
  const [form, setForm] = useState<VendorFormData>({
    name: '',
    category: 'other',
    contactName: '',
    phone: '',
    email: '',
    notes: '',
    active: true,
  })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      if (editing) {
        setForm({
          name: editing.name,
          category: editing.category,
          contactName: editing.contactName,
          phone: editing.phone,
          email: editing.email,
          notes: editing.notes,
          active: editing.active,
        })
      } else {
        setForm({
          name: '',
          category: 'other',
          contactName: '',
          phone: '',
          email: '',
          notes: '',
          active: true,
        })
      }
    }
  }, [open, editing])

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setBusy(true)
    try {
      await onSubmit(form)
      onClose()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="glass-panel w-full max-w-md p-6 relative">
        <button type="button" onClick={onClose} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-domo-deepblue/10">
          <X className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 mb-4">
          <Truck className="w-5 h-5 text-domo-cobalt" />
          <h2 className="text-lg font-semibold">{editing ? 'Editar proveedor' : 'Nuevo proveedor'}</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Nombre empresa</label>
            <input
              className="w-full rounded-lg border px-3 py-2"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Rubro</label>
            <select
              className="w-full rounded-lg border px-3 py-2"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as VendorCategory })}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {categoryLabel[c]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Contacto</label>
            <input
              className="w-full rounded-lg border px-3 py-2"
              value={form.contactName}
              onChange={(e) => setForm({ ...form, contactName: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium mb-1">Teléfono</label>
              <input
                className="w-full rounded-lg border px-3 py-2"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                className="w-full rounded-lg border px-3 py-2"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Notas</label>
            <textarea
              className="w-full rounded-lg border px-3 py-2 min-h-[60px]"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>
          {editing && (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.active !== false}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              Activo
            </label>
          )}
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg border">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={busy}
              className="flex-1 py-2 rounded-lg bg-domo-cobalt text-white font-medium"
            >
              {busy ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
