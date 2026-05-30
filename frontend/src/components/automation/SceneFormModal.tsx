import { Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { IotDevice, SceneAction, SceneFormData } from '../../types/automation'

const emptyForm = (): SceneFormData => ({
  name: '',
  sceneKind: 'custom',
  actions: [],
})

interface SceneFormModalProps {
  open: boolean
  devices: IotDevice[]
  onClose: () => void
  onSaved: () => void
}

export function SceneFormModal({ open, devices, onClose, onSaved }: SceneFormModalProps) {
  const [form, setForm] = useState<SceneFormData>(emptyForm)
  const [selected, setSelected] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setForm(emptyForm())
    setSelected({})
    setError('')
  }, [open])

  const toggleDevice = (deviceId: string) => {
    setSelected((prev) => {
      const next = { ...prev }
      if (next[deviceId]) delete next[deviceId]
      else next[deviceId] = true
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const actions: SceneAction[] = Object.keys(selected).map((deviceId) => ({
      deviceId,
      isOn: true,
    }))
    if (actions.length === 0) {
      setError('Selecciona al menos un dispositivo')
      return
    }
    setLoading(true)
    setError('')
    try {
      await api.automation.scenes.create({ ...form, actions })
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear escena')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  const controllable = devices.filter((d) => d.deviceType !== 'sensor')

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl modal-panel shadow-2xl border border-domo-cobalt/15">
        <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b border-domo-deepblue/10 dark:border-white/10 bg-inherit">
          <h2 className="text-lg font-bold text-domo-deepblue">Nueva escena</h2>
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
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Tipo</span>
            <select
              value={form.sceneKind}
              onChange={(e) => setForm({ ...form, sceneKind: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            >
              <option value="home">Llegada</option>
              <option value="night">Noche</option>
              <option value="away">Ausencia</option>
              <option value="custom">Personalizada</option>
            </select>
          </label>
          <div>
            <span className="text-xs font-bold text-domo-deepblue uppercase">
              Encender al ejecutar
            </span>
            <ul className="mt-2 space-y-2 max-h-48 overflow-y-auto">
              {controllable.map((d) => (
                <li key={d.id}>
                  <label className="flex items-center gap-3 px-3 py-2 rounded-lg border border-domo-deepblue/10 cursor-pointer hover:border-domo-cobalt/30">
                    <input
                      type="checkbox"
                      checked={!!selected[d.id]}
                      onChange={() => toggleDevice(d.id)}
                      className="rounded text-domo-cobalt"
                    />
                    <span className="text-sm font-medium text-domo-deepblue">{d.name}</span>
                    <span className="text-xs text-domo-deepblue/50 ml-auto">
                      {d.isCommon ? 'Común' : d.unitNumber ? `Depto ${d.unitNumber}` : ''}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
            {controllable.length === 0 && (
              <p className="text-xs text-domo-deepblue/50 py-4 text-center">No hay dispositivos controlables.</p>
            )}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border font-semibold">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary py-3 justify-center">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Crear escena'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
