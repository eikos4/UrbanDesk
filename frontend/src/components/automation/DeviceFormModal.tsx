import { Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { DeviceFormData } from '../../types/automation'
import type { Unit } from '../../types/residents'

const emptyForm = (): DeviceFormData => ({
  name: '',
  deviceType: 'switch',
  protocol: 'wifi',
  location: '',
  unitId: '',
})

interface DeviceFormModalProps {
  open: boolean
  isAdmin: boolean
  units: Unit[]
  onClose: () => void
  onSaved: () => void
}

export function DeviceFormModal({ open, isAdmin, units, onClose, onSaved }: DeviceFormModalProps) {
  const [form, setForm] = useState<DeviceFormData>(emptyForm)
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
      await api.automation.devices.create(form)
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear')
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
          <h2 className="text-lg font-bold text-domo-deepblue">Nuevo dispositivo</h2>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-domo-cobalt/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
          )}
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Nombre</span>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          {isAdmin && (
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Unidad (vacío = área común)</span>
              <select
                value={form.unitId}
                onChange={(e) => setForm({ ...form, unitId: e.target.value })}
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              >
                <option value="">Área común</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    Depto {u.number}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Tipo</span>
              <select
                value={form.deviceType}
                onChange={(e) =>
                  setForm({ ...form, deviceType: e.target.value as DeviceFormData['deviceType'] })
                }
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              >
                <option value="light">Luz</option>
                <option value="switch">Enchufe</option>
                <option value="sensor">Sensor</option>
                <option value="thermostat">Termostato</option>
                <option value="lock">Cerradura</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Protocolo</span>
              <select
                value={form.protocol}
                onChange={(e) =>
                  setForm({ ...form, protocol: e.target.value as DeviceFormData['protocol'] })
                }
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              >
                <option value="wifi">Wi-Fi</option>
                <option value="zigbee">Zigbee</option>
                <option value="matter">Matter</option>
                <option value="bluetooth">Bluetooth</option>
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Ubicación</span>
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Living, balcón..."
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border font-semibold">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary py-3 justify-center">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Agregar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
