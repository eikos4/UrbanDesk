import { Loader2, Settings as SettingsIcon } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { BuildingSettingsForm } from '../components/settings/BuildingSettingsForm'
import { PasswordSettingsForm } from '../components/settings/PasswordSettingsForm'
import { PreferencesSettingsForm } from '../components/settings/PreferencesSettingsForm'
import { ProfileSettingsForm } from '../components/settings/ProfileSettingsForm'
import { api } from '../lib/api'
import type { SettingsPayload, SettingsProfile } from '../types/settings'

export function Settings() {
  const { user, refreshUser } = useAuth()
  const [data, setData] = useState<SettingsPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    api.settings
      .get()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Error al cargar'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleProfileSaved = (profile: SettingsProfile) => {
    setData((d) => (d ? { ...d, profile } : d))
    refreshUser()
  }

  if (loading) {
    return (
      <div className="glass-panel p-12 flex flex-col items-center gap-3 text-secondary">
        <Loader2 className="w-8 h-8 animate-spin text-domo-cobalt" />
        Cargando configuración...
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="glass-panel p-8 text-center">
        <p className="text-red-600 dark:text-red-400">{error || 'No se pudo cargar la configuración'}</p>
        <button type="button" onClick={load} className="mt-4 text-sm font-semibold text-domo-cobalt">
          Reintentar
        </button>
      </div>
    )
  }

  const { profile, moduleCatalog } = data
  const role = user?.role ?? profile.role
  const showBuilding = profile.building && role !== 'platform'
  const canEditBuilding = role === 'building'

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-domo-cobalt/15">
          <SettingsIcon className="w-6 h-6 text-domo-cobalt" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-domo-deepblue dark:text-domo-softwhite">
            {role === 'resident' ? 'Mi cuenta' : role === 'reception' ? 'Configuración de recepción' : 'Configuración'}
          </h2>
          <p className="text-sm text-secondary">
            {role === 'platform'
              ? 'Cuenta de operador y parámetros globales'
              : role === 'building'
                ? 'Perfil, edificio y preferencias de administración'
                : role === 'reception'
                  ? 'Perfil de conserjería y notificaciones operativas'
                  : 'Perfil, contacto y notificaciones de tu hogar'}
          </p>
        </div>
      </div>

      <ProfileSettingsForm profile={profile} onSaved={handleProfileSaved} />

      {showBuilding && (
        <BuildingSettingsForm
          building={profile.building!}
          moduleCatalog={moduleCatalog}
          editable={canEditBuilding}
          onBuildingUpdated={(building) =>
            setData((d) =>
              d ? { ...d, profile: { ...d.profile, building, community: d.profile.unit ? `${building.name} · Depto ${d.profile.unit.number}` : building.name } } : d
            )
          }
        />
      )}

      <PreferencesSettingsForm
        profile={profile}
        onSaved={(preferences) => setData((d) => (d ? { ...d, profile: { ...d.profile, preferences } } : d))}
      />

      <PasswordSettingsForm />
    </div>
  )
}
