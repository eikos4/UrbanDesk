import {
  Lightbulb,
  Play,
  Plus,
  Power,
  Sparkles,
  Thermometer,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { DeviceFormModal } from '../components/automation/DeviceFormModal'
import { SceneFormModal } from '../components/automation/SceneFormModal'
import { StatCard } from '../components/StatCard'
import { useAuth } from '../context/AuthContext'
import { api } from '../lib/api'
import type { AutomationScene, AutomationStats, IotDevice } from '../types/automation'
import { deviceTypeLabel, protocolLabel, sceneKindLabel } from '../types/automation'
import type { Unit } from '../types/residents'

type Tab = 'devices' | 'scenes'

export function Automation() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'building'
  const [tab, setTab] = useState<Tab>('devices')
  const [stats, setStats] = useState<AutomationStats | null>(null)
  const [devices, setDevices] = useState<IotDevice[]>([])
  const [scenes, setScenes] = useState<AutomationScene[]>([])
  const [units, setUnits] = useState<Unit[]>([])
  const [deviceModalOpen, setDeviceModalOpen] = useState(false)
  const [sceneModalOpen, setSceneModalOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    api.automation.stats().then(setStats).catch(() => {})
    api.automation.devices.list().then(setDevices).catch(() => {})
    api.automation.scenes.list().then(setScenes).catch(() => {})
    if (isAdmin) api.units.list().then(setUnits).catch(() => {})
  }, [isAdmin])

  useEffect(() => {
    load()
  }, [load])

  const toggleDevice = async (d: IotDevice) => {
    if (d.deviceType === 'sensor') return
    setBusy(true)
    try {
      await api.automation.devices.update(d.id, { isOn: !d.isOn })
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteDevice = async (d: IotDevice) => {
    if (!confirm(`¿Eliminar ${d.name}?`)) return
    try {
      await api.automation.devices.delete(d.id)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    }
  }

  const handleRunScene = async (scene: AutomationScene) => {
    setBusy(true)
    try {
      const result = await api.automation.scenes.run(scene.id)
      setDevices(result.devices)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error al ejecutar escena')
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteScene = async (scene: AutomationScene) => {
    if (!confirm(`¿Eliminar escena "${scene.name}"?`)) return
    try {
      await api.automation.scenes.delete(scene.id)
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Error')
    }
  }

  const canDeleteDevice = (d: IotDevice) =>
    isAdmin || d.ownerId === user?.id

  const canDeleteScene = (s: AutomationScene) =>
    isAdmin || !s.ownerId || s.ownerId === user?.id

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Automatización</p>
        <p className="text-sm text-domo-deepblue/60 mt-1">
          {user?.community ?? 'Tu edificio'} — dispositivos IoT y escenas inteligentes
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Dispositivos" value={stats.totalDevices} icon={Wifi} accent />
          <StatCard label="En línea" value={stats.onlineDevices} icon={Wifi} />
          <StatCard label="Encendidos" value={stats.devicesOn} icon={Lightbulb} />
          <StatCard label="Escenas" value={stats.scenesCount} icon={Sparkles} />
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-domo-deepblue/10 pb-2">
        <button
          type="button"
          onClick={() => setTab('devices')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold ${
            tab === 'devices' ? 'bg-domo-cobalt text-white' : 'text-domo-deepblue/70 hover:bg-domo-cobalt/10'
          }`}
        >
          Dispositivos
        </button>
        <button
          type="button"
          onClick={() => setTab('scenes')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold ${
            tab === 'scenes' ? 'bg-domo-cobalt text-white' : 'text-domo-deepblue/70 hover:bg-domo-cobalt/10'
          }`}
        >
          Escenas
        </button>
      </div>

      {tab === 'devices' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setDeviceModalOpen(true)}
              className="btn-primary text-sm px-4 py-2.5 gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Agregar dispositivo
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {devices.map((d) => (
              <div
                key={d.id}
                className={`glass-panel p-5 ${!d.isOnline ? 'opacity-70' : ''}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {d.deviceType === 'sensor' ? (
                      <Thermometer className="w-5 h-5 text-domo-cobalt" />
                    ) : (
                      <Lightbulb className="w-5 h-5 text-domo-cobalt" />
                    )}
                    <div>
                      <p className="font-bold text-domo-deepblue">{d.name}</p>
                      <p className="text-[10px] text-domo-deepblue/50">
                        {deviceTypeLabel[d.deviceType]} · {protocolLabel[d.protocol]}
                      </p>
                    </div>
                  </div>
                  {d.isOnline ? (
                    <Wifi className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <WifiOff className="w-4 h-4 text-red-400" />
                  )}
                </div>
                <p className="text-xs text-domo-deepblue/60 mt-2">
                  {d.location || 'Sin ubicación'}
                  {d.isCommon ? ' · Área común' : d.unitNumber ? ` · Depto ${d.unitNumber}` : ''}
                </p>
                {d.deviceType === 'sensor' && d.sensorValue != null ? (
                  <p className="text-2xl font-bold text-domo-cobalt mt-3">{d.sensorValue}°</p>
                ) : (
                  <button
                    type="button"
                    disabled={busy || !d.isOnline}
                    onClick={() => toggleDevice(d)}
                    className={`mt-4 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                      d.isOn
                        ? 'bg-domo-cobalt text-white'
                        : 'bg-domo-softwhite border border-domo-deepblue/10 text-domo-deepblue'
                    }`}
                  >
                    <Power className="w-4 h-4" />
                    {d.isOn ? 'Encendido' : 'Apagado'}
                  </button>
                )}
                {canDeleteDevice(d) && (
                  <button
                    type="button"
                    onClick={() => handleDeleteDevice(d)}
                    className="mt-3 text-xs font-bold text-red-600 hover:underline flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Eliminar
                  </button>
                )}
              </div>
            ))}
          </div>
          {devices.length === 0 && (
            <p className="text-center py-16 text-domo-deepblue/50 glass-panel">
              No hay dispositivos conectados.
            </p>
          )}
        </div>
      )}

      {tab === 'scenes' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setSceneModalOpen(true)}
              className="btn-primary text-sm px-4 py-2.5 gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Nueva escena
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {scenes.map((s) => (
              <div key={s.id} className="glass-panel p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-domo-cobalt">
                      {sceneKindLabel[s.sceneKind] ?? s.sceneKind}
                    </span>
                    <p className="font-bold text-domo-deepblue mt-1">{s.name}</p>
                    <p className="text-xs text-domo-deepblue/50 mt-1">
                      {s.actions.length} dispositivo(s)
                      {s.isCommon ? ' · Edificio' : s.unitNumber ? ` · Depto ${s.unitNumber}` : ''}
                    </p>
                  </div>
                  <Sparkles className="w-5 h-5 text-domo-cobalt shrink-0" />
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleRunScene(s)}
                  className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-domo-cobalt text-white text-sm font-bold hover:opacity-90"
                >
                  <Play className="w-4 h-4" />
                  Ejecutar escena
                </button>
                {canDeleteScene(s) && (
                  <button
                    type="button"
                    onClick={() => handleDeleteScene(s)}
                    className="mt-2 text-xs font-bold text-red-600 hover:underline"
                  >
                    Eliminar
                  </button>
                )}
              </div>
            ))}
          </div>
          {scenes.length === 0 && (
            <p className="text-center py-16 text-domo-deepblue/50 glass-panel">
              Crea escenas como Llegada, Noche o Ausencia.
            </p>
          )}
        </div>
      )}

      <DeviceFormModal
        open={deviceModalOpen}
        isAdmin={!!isAdmin}
        units={units}
        onClose={() => setDeviceModalOpen(false)}
        onSaved={load}
      />
      <SceneFormModal
        open={sceneModalOpen}
        devices={devices}
        onClose={() => setSceneModalOpen(false)}
        onSaved={load}
      />
    </div>
  )
}
