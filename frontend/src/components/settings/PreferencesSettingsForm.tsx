import { Bell, Loader2, Moon, Sun } from 'lucide-react'
import { useState } from 'react'
import { useTheme } from '../../context/ThemeContext'
import { api } from '../../lib/api'
import type { SettingsProfile, UserPreferences } from '../../types/settings'
import { SaveMessage, SettingsSection, SettingsToggle } from './SettingsSection'

interface PreferencesSettingsFormProps {
  profile: SettingsProfile
  onSaved: (prefs: UserPreferences) => void
}

export function PreferencesSettingsForm({ profile, onSaved }: PreferencesSettingsFormProps) {
  const { theme, toggleTheme } = useTheme()
  const [prefs, setPrefs] = useState(profile.preferences)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const set = <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
    setPrefs((p) => ({ ...p, [key]: value }))
  }

  const handleSave = async () => {
    setBusy(true)
    setMessage('')
    setError('')
    try {
      const { preferences } = await api.settings.updatePreferences(prefs)
      onSaved(preferences)
      setPrefs(preferences)
      setMessage('Preferencias guardadas')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setBusy(false)
    }
  }

  const isResident = profile.role === 'resident'
  const isStaff = profile.role === 'building' || profile.role === 'reception'

  return (
    <SettingsSection
      title="Preferencias"
      description="Apariencia y notificaciones"
      icon={<Bell className="w-5 h-5" />}
    >
      <div className="flex items-center justify-between py-3 border-b border-domo-deepblue/8 dark:border-white/8 mb-2">
        <div className="flex items-center gap-3">
          {theme === 'dark' ? <Moon className="w-5 h-5 text-domo-cobalt" /> : <Sun className="w-5 h-5 text-domo-cobalt" />}
          <div>
            <p className="font-medium text-domo-deepblue dark:text-domo-softwhite">Modo oscuro</p>
            <p className="text-sm text-secondary">Actual: {theme === 'dark' ? 'Oscuro' : 'Claro'}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="px-4 py-2 rounded-xl bg-domo-cobalt text-white text-sm font-medium"
        >
          Cambiar
        </button>
      </div>

      <div className="mt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-domo-deepblue/50 dark:text-domo-softwhite/50 mb-2">
          Notificaciones
        </p>
        {(isResident || isStaff) && (
          <SettingsToggle
            label="Encargos en conserjería"
            description="Aviso cuando llega un paquete"
            checked={prefs.notifyParcels}
            onChange={(v) => set('notifyParcels', v)}
          />
        )}
        {(isResident || isStaff) && (
          <SettingsToggle
            label="Visitas"
            description="Registro y cambios de estado de visitantes"
            checked={prefs.notifyVisits}
            onChange={(v) => set('notifyVisits', v)}
          />
        )}
        <SettingsToggle
          label="Avisos de la comunidad"
          description="Comunicados oficiales del edificio"
          checked={prefs.notifyCommunity}
          onChange={(v) => set('notifyCommunity', v)}
        />
        {isResident && (
          <SettingsToggle
            label="Encuestas"
            description="Nuevas votaciones del edificio"
            checked={prefs.notifyPolls}
            onChange={(v) => set('notifyPolls', v)}
          />
        )}
        <SettingsToggle
          label="Resumen por correo"
          description="Digest semanal (próximamente)"
          checked={prefs.emailDigest}
          onChange={(v) => set('emailDigest', v)}
          disabled
        />
      </div>

      <div className="mt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-domo-deepblue/50 dark:text-domo-softwhite/50 mb-2">
          Idioma
        </p>
        <div className="flex gap-2">
          {(['es', 'en'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => set('language', lang)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
                prefs.language === lang
                  ? 'bg-domo-cobalt text-white border-domo-cobalt'
                  : 'border-domo-deepblue/15 text-domo-deepblue dark:text-domo-softwhite hover:border-domo-cobalt/40'
              }`}
            >
              {lang === 'es' ? 'Español' : 'English'}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={busy}
        className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-domo-cobalt text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
      >
        {busy && <Loader2 className="w-4 h-4 animate-spin" />}
        Guardar preferencias
      </button>
      <SaveMessage message={message} error={error} />
    </SettingsSection>
  )
}
