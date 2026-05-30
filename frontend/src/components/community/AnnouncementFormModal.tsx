import { Loader2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { AnnouncementFormData } from '../../types/community'

const emptyForm = (): AnnouncementFormData => ({
  title: '',
  body: '',
  priority: 'info',
  pinned: false,
})

interface AnnouncementFormModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
}

export function AnnouncementFormModal({ open, onClose, onSaved }: AnnouncementFormModalProps) {
  const [form, setForm] = useState<AnnouncementFormData>(emptyForm)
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
      await api.community.announcements.create(form)
      onSaved()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al publicar')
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
          <h2 className="text-lg font-bold text-domo-deepblue">Nuevo aviso</h2>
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
            <span className="text-xs font-bold text-domo-deepblue uppercase">Contenido</span>
            <textarea
              required
              rows={4}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt resize-none"
            />
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-bold text-domo-deepblue uppercase">Prioridad</span>
              <select
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value as AnnouncementFormData['priority'] })
                }
                className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
              >
                <option value="info">Informativo</option>
                <option value="urgent">Urgente</option>
              </select>
            </label>
            <label className="flex items-end gap-2 cursor-pointer pb-2">
              <input
                type="checkbox"
                checked={form.pinned}
                onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
                className="rounded text-domo-cobalt"
              />
              <span className="text-sm font-medium text-domo-deepblue">Fijar arriba</span>
            </label>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border font-semibold">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary py-3 justify-center">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Publicar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
