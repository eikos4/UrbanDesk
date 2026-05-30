import { Loader2, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'

interface PollFormModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
}

export function PollFormModal({ open, onClose, onSaved }: PollFormModalProps) {
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['', ''])
  const [endsAt, setEndsAt] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setQuestion('')
    setOptions(['', ''])
    setEndsAt('')
    setError('')
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const opts = options.map((o) => o.trim()).filter(Boolean)
    if (opts.length < 2) {
      setError('Agrega al menos 2 opciones')
      return
    }
    setLoading(true)
    setError('')
    try {
      await api.community.polls.create({
        question,
        options: opts,
        endsAt,
      })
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
          <h2 className="text-lg font-bold text-domo-deepblue">Nueva encuesta</h2>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-domo-cobalt/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
          )}
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Pregunta</span>
            <input
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <div>
            <span className="text-xs font-bold text-domo-deepblue uppercase">Opciones</span>
            <ul className="mt-2 space-y-2">
              {options.map((opt, i) => (
                <li key={i} className="flex gap-2">
                  <input
                    value={opt}
                    onChange={(e) => {
                      const next = [...options]
                      next[i] = e.target.value
                      setOptions(next)
                    }}
                    placeholder={`Opción ${i + 1}`}
                    className="flex-1 px-3 py-2 rounded-lg border border-domo-deepblue/10 text-sm outline-none focus:border-domo-cobalt"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setOptions(options.filter((_, j) => j !== i))}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {options.length < 6 && (
              <button
                type="button"
                onClick={() => setOptions([...options, ''])}
                className="mt-2 text-xs font-bold text-domo-cobalt flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Agregar opción
              </button>
            )}
          </div>
          <label className="block">
            <span className="text-xs font-bold text-domo-deepblue uppercase">Cierra el (opcional)</span>
            <input
              type="datetime-local"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl border border-domo-deepblue/10 outline-none focus:border-domo-cobalt"
            />
          </label>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border font-semibold">
              Cancelar
            </button>
            <button type="submit" disabled={loading} className="flex-1 btn-primary py-3 justify-center">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Crear encuesta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
