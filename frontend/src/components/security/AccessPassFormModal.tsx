import { Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { AccessPassFormData } from '../../types/security'
import type { Resident } from '../../types/residents'

const emptyForm = (): AccessPassFormData => ({
  label: '',
  passType: 'qr',
  code: '',
  validUntil: '',
  residentId: '',
})

interface AccessPassFormModalProps {
  open: boolean
  residents: Resident[]
  onClose: () => void
  onSaved: () => void
}

export function AccessPassFormModal({ open, residents, onClose, onSaved }: AccessPassFormModalProps) {
  const [form, setForm] = useState<AccessPassFormData>(emptyForm)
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
      await api.security.access.create(form)
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear pase')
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
          <h2 className="text-lg font-bold text-domo-deepblue">Nuevo pase de acceso</h2>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-domo-cobalt/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
          )}
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Etiqueta</span>
            <input
              required
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Residente</span>
            <select
              value={form.residentId}
              onChange={(e) => setForm({ ...form, residentId: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            >
              <option value="">General edificio</option>
              {residents.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Tipo</span>
              <select
                value={form.passType}
                onChange={(e) =>
                  setForm({ ...form, passType: e.target.value as AccessPassFormData['passType'] })
                }
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              >
                <option value="qr">QR</option>
                <option value="rfid">RFID</option>
                <option value="remote">Remoto</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Código</span>
              <input
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Válido hasta</span>
            <input
              type="date"
              value={form.validUntil}
              onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border font-semibold">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary py-3 justify-center">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Crear pase'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
