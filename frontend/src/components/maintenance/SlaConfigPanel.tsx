import { Clock, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { SlaConfig } from '../../types/maintenance'
import { priorityLabel } from '../../types/maintenance'

export function SlaConfigPanel() {
  const [config, setConfig] = useState<SlaConfig | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.maintenance.sla.get().then(setConfig).catch(() => {})
  }, [])

  if (!config) return null

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const updated = await api.maintenance.sla.update(config)
      setConfig(updated)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="glass-panel p-4 space-y-3">
      <h3 className="font-semibold flex items-center gap-2 text-sm">
        <Clock className="w-4 h-4 text-domo-cobalt" />
        Plazos SLA (horas de resolución)
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(
          [
            ['hoursUrgent', 'urgent'],
            ['hoursHigh', 'high'],
            ['hoursMedium', 'medium'],
            ['hoursLow', 'low'],
          ] as const
        ).map(([key, pri]) => (
          <div key={key}>
            <label className="text-xs text-domo-deepblue/60 block mb-1">
              {priorityLabel[pri]}
            </label>
            <input
              type="number"
              min={1}
              max={720}
              className="w-full rounded-lg border px-2 py-1.5 text-sm"
              value={config[key]}
              onChange={(e) =>
                setConfig({ ...config, [key]: Number(e.target.value) || config[key] })
              }
            />
          </div>
        ))}
      </div>
      <div className="max-w-xs">
        <label className="text-xs text-domo-deepblue/60 block mb-1">
          Alerta previa (% del plazo)
        </label>
        <input
          type="number"
          min={50}
          max={95}
          className="w-full rounded-lg border px-2 py-1.5 text-sm"
          value={config.warningPercent}
          onChange={(e) =>
            setConfig({ ...config, warningPercent: Number(e.target.value) || 80 })
          }
        />
      </div>
      <button
        type="submit"
        disabled={busy}
        className="flex items-center gap-1 px-4 py-2 rounded-lg bg-domo-cobalt text-white text-sm"
      >
        <Save className="w-4 h-4" />
        Guardar SLA
      </button>
    </form>
  )
}
