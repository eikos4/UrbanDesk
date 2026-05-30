import { Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Resident, ResidentFormData, Unit } from '../../types/residents'
import { api } from '../../lib/api'

const emptyForm = (): ResidentFormData => ({
  email: '',
  name: '',
  password: 'demo123',
  phone: '',
  emergencyContact: '',
  vehiclePlate: '',
  unitId: '',
  active: true,
})

interface ResidentFormModalProps {
  open: boolean
  resident: Resident | null
  units: Unit[]
  onClose: () => void
  onSaved: () => void
}

export function ResidentFormModal({ open, resident, units, onClose, onSaved }: ResidentFormModalProps) {
  const isEdit = !!resident
  const [form, setForm] = useState<ResidentFormData>(emptyForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    if (resident) {
      setForm({
        email: resident.email,
        name: resident.name,
        phone: resident.phone,
        emergencyContact: resident.emergencyContact,
        vehiclePlate: resident.vehiclePlate,
        unitId: resident.unitId ?? '',
        active: resident.active,
      })
    } else {
      setForm(emptyForm())
    }
  }, [open, resident])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const payload = {
        ...form,
        unitId: form.unitId || null,
      }
      if (isEdit) {
        const { password, ...rest } = payload
        const updatePayload = password ? payload : rest
        await api.residents.update(resident!.id, updatePayload)
      } else {
        await api.residents.create(payload)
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
            {isEdit ? 'Editar residente' : 'Nuevo residente'}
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
            <span className="text-xs font-bold text-domo-deepblue uppercase">Nombre completo</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Correo (acceso app)</span>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          {!isEdit && (
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Contraseña inicial</span>
              <input
                type="password"
                value={form.password ?? ''}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
          )}
          {isEdit && (
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Nueva contraseña (opcional)</span>
              <input
                type="password"
                value={form.password ?? ''}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Dejar vacío para no cambiar"
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
          )}
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Unidad / Depto</span>
            <select
              value={form.unitId ?? ''}
              onChange={(e) => setForm({ ...form, unitId: e.target.value || null })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            >
              <option value="">Sin asignar</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.number}
                  {u.floor != null ? ` (Piso ${u.floor})` : ''}
                </option>
              ))}
            </select>
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Teléfono</span>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Patente</span>
              <input
                value={form.vehiclePlate}
                onChange={(e) => setForm({ ...form, vehiclePlate: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Contacto de emergencia</span>
            <input
              value={form.emergencyContact}
              onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          {isEdit && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="rounded border-domo-cobalt text-domo-cobalt"
              />
              <span className="text-sm font-medium text-domo-deepblue">Residente activo</span>
            </label>
          )}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border font-semibold text-domo-deepblue"
            >
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary py-3 justify-center">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : isEdit ? 'Guardar' : 'Registrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
