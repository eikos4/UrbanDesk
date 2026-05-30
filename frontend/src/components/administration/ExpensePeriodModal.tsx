import { Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { ExpensePeriodFormData } from '../../types/administration'

const emptyForm = (): ExpensePeriodFormData => {
  const now = new Date()
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const due = new Date(now.getFullYear(), now.getMonth(), 15)
  return {
    label: '',
    periodMonth: `${month}-01`,
    dueDate: due.toISOString().slice(0, 10),
    amountPerUnit: 0,
    notes: '',
  }
}

interface ExpensePeriodModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
}

export function ExpensePeriodModal({ open, onClose, onSaved }: ExpensePeriodModalProps) {
  const [form, setForm] = useState<ExpensePeriodFormData>(emptyForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setForm(emptyForm())
      setError('')
    }
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.administration.expenses.create(form)
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear período')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl modal-panel shadow-2xl border border-domo-cobalt/15">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-bold text-domo-deepblue">Nuevo gasto común</h2>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-domo-cobalt/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
          )}
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Nombre del período</span>
            <input
              required
              placeholder="Gasto común Junio 2026"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Mes (referencia)</span>
              <input
                type="date"
                required
                value={form.periodMonth}
                onChange={(e) => setForm({ ...form, periodMonth: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Vencimiento</span>
              <input
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Monto por unidad (CLP)</span>
            <input
              type="number"
              required
              min={0}
              value={form.amountPerUnit || ''}
              onChange={(e) => setForm({ ...form, amountPerUnit: Number(e.target.value) })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Notas</span>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt resize-none"
            />
          </label>
          <p className="text-xs text-domo-deepblue/50">
            Se generará un cargo por cada unidad registrada en el edificio.
          </p>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border font-semibold">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary py-3 justify-center">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Crear período'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
