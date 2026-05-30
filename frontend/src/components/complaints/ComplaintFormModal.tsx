import { MessageSquareWarning, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { ComplaintCategory, ComplaintFormData, TicketKind } from '../../types/complaints'
import { complaintCategoryLabel, ticketKindLabel } from '../../types/complaints'

interface Props {
  open: boolean
  onClose: () => void
  onSubmit: (data: ComplaintFormData) => Promise<void>
}

const categories = Object.keys(complaintCategoryLabel) as ComplaintCategory[]
const kinds: TicketKind[] = ['complaint', 'suggestion', 'praise']

export function ComplaintFormModal({ open, onClose, onSubmit }: Props) {
  const [form, setForm] = useState<ComplaintFormData>({
    ticketKind: 'complaint',
    title: '',
    description: '',
    complaintCategory: 'other',
    areaType: 'unit',
  })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setForm({
        ticketKind: 'complaint',
        title: '',
        description: '',
        complaintCategory: 'other',
        areaType: 'unit',
        locationDetail: '',
      })
    }
  }, [open])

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
          <MessageSquareWarning className="w-5 h-5 text-domo-cobalt" />
          <h2 className="text-lg font-semibold">Nuevo reclamo o sugerencia</h2>
        </div>
        <p className="text-sm text-domo-deepblue/60 mb-4">
          Recibirá un número de seguimiento y notificaciones cuando administración responda.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Tipo</label>
            <div className="flex flex-wrap gap-2">
              {kinds.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setForm({ ...form, ticketKind: k })}
                  className={`px-3 py-1.5 rounded-full text-sm ${
                    form.ticketKind === k ? 'bg-domo-cobalt text-white' : 'bg-domo-deepblue/10'
                  }`}
                >
                  {ticketKindLabel[k]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Categoría</label>
            <select
              className="w-full rounded-lg border px-3 py-2"
              value={form.complaintCategory}
              onChange={(e) =>
                setForm({ ...form, complaintCategory: e.target.value as ComplaintCategory })
              }
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {complaintCategoryLabel[c]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Asunto</label>
            <input
              className="w-full rounded-lg border px-3 py-2"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Resumen breve del reclamo"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Detalle</label>
            <textarea
              className="w-full rounded-lg border px-3 py-2 min-h-[100px]"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describa el hecho, fechas y horarios si aplica…"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Ubicación</label>
              <select
                className="w-full rounded-lg border px-3 py-2 text-sm"
                value={form.areaType}
                onChange={(e) =>
                  setForm({ ...form, areaType: e.target.value as 'unit' | 'common' })
                }
              >
                <option value="unit">Mi unidad</option>
                <option value="common">Área común</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Referencia</label>
              <input
                className="w-full rounded-lg border px-3 py-2 text-sm"
                value={form.locationDetail ?? ''}
                onChange={(e) => setForm({ ...form, locationDetail: e.target.value })}
                placeholder="Piso, sector…"
              />
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-2 rounded-lg border">
              Cancelar
            </button>
            <button
              type="submit"
              disabled={busy}
              className="flex-1 py-2 rounded-lg bg-domo-cobalt text-white font-medium"
            >
              {busy ? 'Enviando…' : 'Enviar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
