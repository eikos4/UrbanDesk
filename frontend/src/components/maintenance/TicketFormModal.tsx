import { Wrench, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { TicketFormData, VendorCategory, TicketPriority, TicketArea } from '../../types/maintenance'
import { areaLabel, categoryLabel, priorityLabel } from '../../types/maintenance'

interface Props {
  open: boolean
  onClose: () => void
  onSubmit: (data: TicketFormData) => Promise<void>
  isStaff?: boolean
}

const categories = Object.keys(categoryLabel) as VendorCategory[]
const priorities = Object.keys(priorityLabel) as TicketPriority[]

export function TicketFormModal({ open, onClose, onSubmit, isStaff }: Props) {
  const [form, setForm] = useState<TicketFormData>({
    title: '',
    description: '',
    category: 'other',
    priority: 'medium',
    areaType: 'unit',
  })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setForm({
        title: '',
        description: '',
        category: 'other',
        priority: 'medium',
        areaType: isStaff ? 'common' : 'unit',
      })
    }
  }, [open, isStaff])

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return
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
      <div className="glass-panel w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
        <button type="button" onClick={onClose} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-domo-deepblue/10">
          <X className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 mb-4">
          <Wrench className="w-5 h-5 text-domo-cobalt" />
          <h2 className="text-lg font-semibold">Nuevo reporte</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Título</label>
            <input
              className="w-full rounded-lg border border-domo-deepblue/20 px-3 py-2 bg-white/80 dark:bg-domo-deepblue/30"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ej. Filtración en baño"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Descripción</label>
            <textarea
              className="w-full rounded-lg border border-domo-deepblue/20 px-3 py-2 bg-white/80 dark:bg-domo-deepblue/30 min-h-[80px]"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Categoría</label>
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
              <label className="block text-sm font-medium mb-1">Prioridad</label>
              <select
                className="w-full rounded-lg border px-3 py-2"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as TicketPriority })}
              >
                {priorities.map((p) => (
                  <option key={p} value={p}>
                    {priorityLabel[p]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Ubicación</label>
            <select
              className="w-full rounded-lg border px-3 py-2"
              value={form.areaType}
              onChange={(e) => setForm({ ...form, areaType: e.target.value as TicketArea })}
            >
              {(Object.keys(areaLabel) as TicketArea[]).map((a) => (
                <option key={a} value={a}>
                  {areaLabel[a]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Detalle ubicación</label>
            <input
              className="w-full rounded-lg border px-3 py-2"
              value={form.locationDetail ?? ''}
              onChange={(e) => setForm({ ...form, locationDetail: e.target.value })}
              placeholder="Ej. Baño principal, hall piso 4"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg border">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={busy}
              className="flex-1 py-2 rounded-lg bg-domo-cobalt text-white font-medium disabled:opacity-50"
            >
              {busy ? 'Enviando…' : 'Crear ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
