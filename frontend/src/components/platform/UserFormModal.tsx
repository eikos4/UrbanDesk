import { Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { Building } from '../../types/platform'

interface UserFormModalProps {
  open: boolean
  buildings: Building[]
  onClose: () => void
  onSaved: () => void
}

export function UserFormModal({ open, buildings, onClose, onSaved }: UserFormModalProps) {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('demo123')
  const [buildingId, setBuildingId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setError('')
      setEmail('')
      setName('')
      setPassword('demo123')
      setBuildingId(buildings[0]?.id ?? '')
    }
  }, [open, buildings])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!buildingId) {
      setError('Selecciona un edificio')
      return
    }
    setLoading(true)
    setError('')
    try {
      await api.platform.users.create({ email, name, password, buildingId })
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear usuario')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl modal-panel shadow-2xl border border-domo-cobalt/15 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-domo-deepblue">Invitar admin de edificio</h2>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-domo-cobalt/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
          )}
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Nombre</span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Correo</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Contraseña inicial</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Edificio</span>
            <select
              required
              value={buildingId}
              onChange={(e) => setBuildingId(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            >
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border font-semibold text-domo-deepblue"
            >
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary py-3 justify-center">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Crear usuario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
