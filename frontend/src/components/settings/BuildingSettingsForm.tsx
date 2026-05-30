import { Building2, Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { ModuleCatalogItem, SettingsBuildingInfo } from '../../types/settings'
import { SaveMessage, SettingsField, SettingsSection, settingsInputClass } from './SettingsSection'

interface BuildingSettingsFormProps {
  building: SettingsBuildingInfo
  moduleCatalog: ModuleCatalogItem[]
  editable: boolean
  onBuildingUpdated?: (b: SettingsBuildingInfo) => void
}

const planLabels: Record<string, string> = {
  resident: 'Residente',
  smart: 'Edificio Smart',
  enterprise: 'Enterprise',
}

const statusLabels: Record<string, string> = {
  active: 'Activo',
  trial: 'Prueba',
  suspended: 'Suspendido',
}

export function BuildingSettingsForm({
  building,
  moduleCatalog,
  editable,
  onBuildingUpdated,
}: BuildingSettingsFormProps) {
  const [name, setName] = useState(building.name)
  const [address, setAddress] = useState(building.address)
  const [city, setCity] = useState(building.city)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setName(building.name)
    setAddress(building.address)
    setCity(building.city)
  }, [building])

  const moduleName = (id: string) => moduleCatalog.find((m) => m.id === id)?.name ?? id

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editable) return
    setBusy(true)
    setMessage('')
    setError('')
    try {
      const { building: updated } = await api.settings.updateBuilding({ name, address, city })
      onBuildingUpdated?.(updated)
      setMessage('Datos del edificio actualizados')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setBusy(false)
    }
  }

  return (
    <SettingsSection
      title="Mi edificio"
      description={
        editable
          ? 'Información general de la comunidad'
          : 'Datos de tu comunidad (solo lectura)'
      }
      icon={<Building2 className="w-5 h-5" />}
    >
      {editable ? (
        <form onSubmit={handleSave} className="space-y-4">
          <SettingsField label="Nombre del edificio">
            <input className={settingsInputClass()} value={name} onChange={(e) => setName(e.target.value)} required />
          </SettingsField>
          <SettingsField label="Dirección">
            <input className={settingsInputClass()} value={address} onChange={(e) => setAddress(e.target.value)} />
          </SettingsField>
          <SettingsField label="Ciudad">
            <input className={settingsInputClass()} value={city} onChange={(e) => setCity(e.target.value)} required />
          </SettingsField>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-domo-cobalt text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            Guardar edificio
          </button>
          <SaveMessage message={message} error={error} />
        </form>
      ) : (
        <dl className="grid sm:grid-cols-2 gap-3 text-sm mb-4">
          <div>
            <dt className="text-secondary text-xs">Nombre</dt>
            <dd className="font-semibold text-domo-deepblue dark:text-domo-softwhite">{building.name}</dd>
          </div>
          <div>
            <dt className="text-secondary text-xs">Ciudad</dt>
            <dd className="font-semibold">{building.city}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-secondary text-xs">Dirección</dt>
            <dd className="font-semibold">{building.address || '—'}</dd>
          </div>
        </dl>
      )}

      <div className="mt-6 pt-5 border-t border-domo-deepblue/10 dark:border-white/10">
        <p className="text-xs font-bold uppercase tracking-wider text-domo-deepblue/50 mb-3">Plan y estado</p>
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="px-3 py-1 rounded-lg bg-domo-cobalt/15 text-domo-cobalt text-xs font-bold">
            {planLabels[building.plan] ?? building.plan}
          </span>
          <span className="px-3 py-1 rounded-lg bg-domo-deepblue/10 text-domo-deepblue dark:text-domo-softwhite text-xs font-bold">
            {statusLabels[building.status] ?? building.status}
          </span>
          <span className="px-3 py-1 rounded-lg bg-domo-deepblue/10 text-xs font-medium">
            {building.unitsCount} unidades · {building.residentsCount} residentes
          </span>
        </div>
        {!editable && (
          <p className="text-xs text-secondary mb-3">
            Para cambiar plan o módulos, contacta al administrador de la plataforma URBANDESK.
          </p>
        )}
        <p className="text-xs font-bold uppercase tracking-wider text-domo-deepblue/50 mb-2">Módulos activos</p>
        <div className="flex flex-wrap gap-1.5">
          {building.modules.length === 0 ? (
            <span className="text-sm text-secondary">Ninguno configurado</span>
          ) : (
            building.modules.map((id) => (
              <span
                key={id}
                className="text-xs px-2 py-1 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-medium"
              >
                {moduleName(id)}
              </span>
            ))
          )}
        </div>
      </div>
    </SettingsSection>
  )
}
