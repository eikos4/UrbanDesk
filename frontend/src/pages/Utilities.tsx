import {
  AlertTriangle,
  Droplets,
  Gauge,
  Plus,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { StatCard } from '../components/StatCard'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import type { Unit } from '../types/residents'
import type {
  AddReadingFormData,
  CreateMeterFormData,
  UtilitiesDashboard,
  UtilityAlert,
  UtilityMeter,
  UtilityReading,
} from '../types/utilities'
import { alertKindLabel, meterTypeLabel } from '../types/utilities'

type Tab = 'dashboard' | 'meters' | 'alerts'

function ChangeBadge({ pct }: { pct: number }) {
  const up = pct > 0
  const Icon = up ? TrendingUp : TrendingDown
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-xs font-bold ${up ? 'text-amber-600' : 'text-emerald-600'}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {pct > 0 ? '+' : ''}
      {pct}%
    </span>
  )
}

function MiniBarChart({ series }: { series: { date: string; electricity: number; water: number }[] }) {
  const recent = series.slice(-21)
  const maxE = Math.max(...recent.map((d) => d.electricity), 1)
  const maxW = Math.max(...recent.map((d) => d.water), 0.1)

  return (
    <div className="mt-4">
      <p className="text-xs font-bold uppercase text-domo-cobalt mb-2">Últimas 3 semanas</p>
      <div className="flex items-end gap-0.5 h-24">
        {recent.map((d) => (
          <div key={d.date} className="flex-1 flex flex-col justify-end gap-0.5 min-w-0" title={d.date}>
            <div
              className="w-full bg-amber-400/80 rounded-t-sm"
              style={{ height: `${(d.electricity / maxE) * 70}%` }}
            />
            <div
              className="w-full bg-sky-500/80 rounded-t-sm"
              style={{ height: `${(d.water / maxW) * 40}%` }}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-4 mt-2 text-[10px] text-secondary">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-sm bg-amber-400" /> kWh
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-sm bg-sky-500" /> m³
        </span>
      </div>
    </div>
  )
}

export function Utilities() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'building'
  const [tab, setTab] = useState<Tab>('dashboard')
  const [periodDays, setPeriodDays] = useState(30)
  const [dashboard, setDashboard] = useState<UtilitiesDashboard | null>(null)
  const [alerts, setAlerts] = useState<UtilityAlert[]>([])
  const [units, setUnits] = useState<Unit[]>([])
  const [selectedMeterId, setSelectedMeterId] = useState<string | null>(null)
  const [readings, setReadings] = useState<UtilityReading[]>([])
  const [meterForm, setMeterForm] = useState<CreateMeterFormData>({
    name: '',
    meterType: 'electricity',
    unitId: null,
    location: '',
    serialNumber: '',
  })
  const [readingForm, setReadingForm] = useState<AddReadingFormData>({ value: 0, notes: '' })
  const [busy, setBusy] = useState(false)

  const loadDashboard = useCallback(() => {
    api.utilities.dashboard(periodDays).then(setDashboard).catch(() => setDashboard(null))
  }, [periodDays])

  const loadAlerts = useCallback(() => {
    api.utilities.alerts.list().then(setAlerts).catch(() => setAlerts([]))
  }, [])

  const load = useCallback(() => {
    loadDashboard()
    loadAlerts()
    if (isAdmin) api.units.list().then(setUnits).catch(() => {})
  }, [loadDashboard, loadAlerts, isAdmin])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (!selectedMeterId) {
      setReadings([])
      return
    }
    api.utilities.meters.readings(selectedMeterId, 40).then(setReadings).catch(() => setReadings([]))
  }, [selectedMeterId])

  const selectedMeter = useMemo(
    () => dashboard?.meters.find((m) => m.id === selectedMeterId) ?? null,
    [dashboard, selectedMeterId]
  )

  const handleCreateMeter = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!meterForm.name.trim()) return
    setBusy(true)
    try {
      await api.utilities.meters.create(meterForm)
      setMeterForm({ name: '', meterType: 'electricity', unitId: null, location: '', serialNumber: '' })
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const handleAddReading = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedMeterId || !readingForm.value) return
    setBusy(true)
    try {
      await api.utilities.meters.addReading(selectedMeterId, readingForm)
      setReadingForm({ value: 0, notes: '' })
      load()
      api.utilities.meters.readings(selectedMeterId, 40).then(setReadings)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const handleAlert = async (id: string, status: 'acknowledged' | 'resolved') => {
    try {
      await api.utilities.alerts.acknowledge(id, status)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    }
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'dashboard', label: 'Análisis' },
    { id: 'meters', label: 'Medidores' },
    { id: 'alerts', label: 'Alertas' },
  ]

  const maxRankE = Math.max(...(dashboard?.topConsumers.map((u) => u.electricityKwh) ?? [1]), 1)

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Servicios</p>
          <p className="text-sm text-domo-deepblue/60 mt-1">
            Consumo eléctrico e hídrico — histórico, comparativas y detección de fugas
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-secondary">Período</label>
          <select
            value={periodDays}
            onChange={(e) => setPeriodDays(Number(e.target.value))}
            className="px-3 py-1.5 rounded-lg border border-domo-deepblue/10 text-sm"
          >
            <option value={7}>7 días</option>
            <option value={30}>30 días</option>
            <option value={60}>60 días</option>
            <option value={90}>90 días</option>
          </select>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap border-b border-domo-deepblue/10 pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-semibold rounded-t-lg ${
              tab === t.id
                ? 'bg-domo-cobalt text-white'
                : 'text-domo-deepblue/60 hover:bg-domo-deepblue/5'
            }`}
          >
            {t.label}
            {t.id === 'alerts' && dashboard && dashboard.summary.openAlerts > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px]">
                {dashboard.summary.openAlerts}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && dashboard && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Electricidad"
              value={`${dashboard.summary.electricityKwh} kWh`}
              icon={Zap}
              accent
              sub={
                <ChangeBadge pct={dashboard.summary.electricityChangePct} />
              }
            />
            <StatCard
              label="Agua"
              value={`${dashboard.summary.waterM3} m³`}
              icon={Droplets}
              sub={<ChangeBadge pct={dashboard.summary.waterChangePct} />}
            />
            <StatCard
              label="Alertas abiertas"
              value={dashboard.summary.openAlerts}
              icon={AlertTriangle}
            />
            <StatCard
              label="Medidores activos"
              value={dashboard.summary.activeMeters}
              icon={Gauge}
              sub={
                <span className="text-xs text-secondary">
                  {dashboard.summary.iotLinkedMeters} vinculados IoT
                </span>
              }
            />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-panel p-5">
              <h3 className="font-bold text-domo-deepblue flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-domo-cobalt" />
                Comparativa de períodos
              </h3>
              <div className="mt-4 space-y-4">
                {dashboard.periodComparisons.map((c) => (
                  <div key={c.label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{c.label}</span>
                      <ChangeBadge pct={c.changePct} />
                    </div>
                    <div className="flex gap-2 items-center text-xs text-secondary">
                      <span>Actual: {c.current}</span>
                      <span>· Anterior: {c.previous}</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-domo-deepblue/10 overflow-hidden flex">
                      <div
                        className="h-full bg-domo-cobalt"
                        style={{
                          width: `${Math.min(100, (c.current / Math.max(c.current, c.previous, 1)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <MiniBarChart series={dashboard.dailySeries} />
            </div>

            <div className="glass-panel p-5">
              <h3 className="font-bold text-domo-deepblue">Departamentos — mayor consumo</h3>
              <p className="text-xs text-secondary mt-1">
                Ranking por unidad en los últimos {dashboard.periodDays} días
              </p>
              {dashboard.topConsumers.length === 0 ? (
                <p className="text-sm text-secondary py-8 text-center">Sin medidores por departamento.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {dashboard.topConsumers.map((u) => (
                    <li key={u.unitId ?? u.unitNumber}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-semibold">{u.label}</span>
                        <span className="text-xs text-secondary">#{u.rank}</span>
                      </div>
                      <div className="h-2 rounded-full bg-domo-deepblue/10 overflow-hidden mb-1">
                        <div
                          className="h-full bg-amber-400"
                          style={{ width: `${(u.electricityKwh / maxRankE) * 100}%` }}
                        />
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-secondary">
                        <span>{u.electricityKwh} kWh</span>
                        <span>{u.waterM3} m³ agua</span>
                        {u.electricityVsAvgPct > 15 && (
                          <span className="text-amber-600 font-semibold">
                            +{u.electricityVsAvgPct}% vs promedio
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {dashboard.alerts.length > 0 && (
            <div className="glass-panel p-5 border-amber-500/30">
              <h3 className="font-bold text-amber-800 dark:text-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Alertas recientes
              </h3>
              <ul className="mt-3 space-y-2">
                {dashboard.alerts.slice(0, 4).map((a) => (
                  <li key={a.id} className="p-3 rounded-lg bg-amber-500/10 text-sm">
                    <p className="font-semibold">{a.title}</p>
                    <p className="text-xs text-secondary mt-1">{a.description}</p>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setTab('alerts')}
                className="mt-3 text-sm font-semibold text-domo-cobalt hover:underline"
              >
                Ver todas las alertas →
              </button>
            </div>
          )}
        </>
      )}

      {tab === 'meters' && (
        <div className="grid lg:grid-cols-3 gap-6">
          {isAdmin && (
            <form onSubmit={handleCreateMeter} className="glass-panel p-5 space-y-3 h-fit">
              <h3 className="font-bold text-domo-deepblue flex items-center gap-2">
                <Plus className="w-5 h-5 text-domo-cobalt" />
                Nuevo medidor
              </h3>
              <input
                required
                placeholder="Nombre"
                value={meterForm.name}
                onChange={(e) => setMeterForm({ ...meterForm, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border text-sm"
              />
              <select
                value={meterForm.meterType}
                onChange={(e) =>
                  setMeterForm({
                    ...meterForm,
                    meterType: e.target.value as 'electricity' | 'water',
                  })
                }
                className="w-full px-3 py-2 rounded-lg border text-sm"
              >
                <option value="electricity">Electricidad</option>
                <option value="water">Agua</option>
              </select>
              <select
                value={meterForm.unitId ?? ''}
                onChange={(e) =>
                  setMeterForm({ ...meterForm, unitId: e.target.value || null })
                }
                className="w-full px-3 py-2 rounded-lg border text-sm"
              >
                <option value="">Área común / edificio</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    Depto {u.number}
                  </option>
                ))}
              </select>
              <input
                placeholder="Ubicación"
                value={meterForm.location ?? ''}
                onChange={(e) => setMeterForm({ ...meterForm, location: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border text-sm"
              />
              <button type="submit" disabled={busy} className="w-full btn-primary py-2 text-sm justify-center">
                Registrar medidor
              </button>
              <p className="text-[10px] text-secondary">
                Compatible con lectura manual o sensor IoT vinculado.
              </p>
            </form>
          )}

          <div className={`space-y-4 ${isAdmin ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
            <ul className="space-y-2">
              {(dashboard?.meters ?? []).map((m: UtilityMeter) => (
                <li
                  key={m.id}
                  className={`glass-panel p-4 cursor-pointer transition-colors ${
                    selectedMeterId === m.id ? 'ring-2 ring-domo-cobalt' : ''
                  }`}
                  onClick={() => setSelectedMeterId(m.id)}
                >
                  <div className="flex justify-between gap-2">
                    <div>
                      <p className="font-semibold text-domo-deepblue">{m.name}</p>
                      <p className="text-xs text-secondary">
                        {meterTypeLabel[m.meterType]}
                        {m.unitNumber ? ` · Depto ${m.unitNumber}` : ' · Área común'}
                        {m.location ? ` · ${m.location}` : ''}
                      </p>
                    </div>
                    <div className="text-right text-xs">
                      {m.lastValue != null && (
                        <p className="font-mono font-bold text-domo-cobalt">
                          {m.lastValue} {m.unitLabel}
                        </p>
                      )}
                      {m.lastReadingAt && (
                        <p className="text-secondary">
                          {new Date(m.lastReadingAt).toLocaleDateString('es-CL')}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {selectedMeter && isAdmin && (
              <form onSubmit={handleAddReading} className="glass-panel p-5 space-y-3">
                <h3 className="font-bold text-sm">Registrar lectura — {selectedMeter.name}</h3>
                <p className="text-xs text-secondary">
                  Valor acumulado del medidor ({selectedMeter.unitLabel}). Debe ser mayor o igual a la lectura
                  anterior.
                </p>
                <input
                  type="number"
                  step="0.001"
                  required
                  min={selectedMeter.lastValue ?? 0}
                  placeholder="Lectura acumulada"
                  value={readingForm.value || ''}
                  onChange={(e) =>
                    setReadingForm({ ...readingForm, value: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg border text-sm"
                />
                <input
                  placeholder="Notas (opcional)"
                  value={readingForm.notes ?? ''}
                  onChange={(e) => setReadingForm({ ...readingForm, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border text-sm"
                />
                <button type="submit" disabled={busy} className="btn-primary py-2 text-sm justify-center w-full">
                  Guardar lectura
                </button>
              </form>
            )}

            {selectedMeter && readings.length > 0 && (
              <div className="glass-panel p-5 overflow-x-auto">
                <h3 className="font-bold text-sm mb-3">Historial de lecturas</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-secondary border-b">
                      <th className="pb-2">Fecha</th>
                      <th className="pb-2">Acumulado</th>
                      <th className="pb-2">Consumo</th>
                      <th className="pb-2">Origen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {readings.map((r) => (
                      <tr key={r.id} className="border-b border-domo-deepblue/5">
                        <td className="py-2">
                          {new Date(r.readAt).toLocaleString('es-CL', {
                            dateStyle: 'short',
                            timeStyle: 'short',
                          })}
                        </td>
                        <td className="py-2 font-mono">{r.value}</td>
                        <td className="py-2">
                          {r.consumptionSincePrevious != null
                            ? `+${r.consumptionSincePrevious}`
                            : '—'}
                        </td>
                        <td className="py-2 text-xs capitalize">{r.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'alerts' && (
        <ul className="space-y-3">
          {(alerts.length ? alerts : dashboard?.alerts ?? []).map((a) => (
            <li key={a.id} className="glass-panel p-4">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase text-domo-cobalt">
                    {alertKindLabel[a.alertKind]}
                  </span>
                  <p className="font-semibold text-domo-deepblue mt-1">{a.title}</p>
                  <p className="text-sm text-secondary mt-1">{a.description}</p>
                  <p className="text-xs text-secondary mt-2">
                    {new Date(a.detectedAt).toLocaleString('es-CL')} · {a.severity}
                  </p>
                </div>
                {isAdmin && a.status === 'open' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleAlert(a.id, 'acknowledged')}
                      className="px-3 py-1.5 rounded-lg border text-xs font-semibold"
                    >
                      Revisar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAlert(a.id, 'resolved')}
                      className="px-3 py-1.5 rounded-lg bg-domo-cobalt text-white text-xs font-semibold"
                    >
                      Resolver
                    </button>
                  </div>
                )}
                {a.status !== 'open' && (
                  <span className="text-xs font-bold uppercase text-emerald-600">{a.status}</span>
                )}
              </div>
            </li>
          ))}
          {alerts.length === 0 && !dashboard?.alerts.length && (
            <p className="text-center py-12 text-secondary glass-panel">Sin alertas activas.</p>
          )}
        </ul>
      )}
    </div>
  )
}
