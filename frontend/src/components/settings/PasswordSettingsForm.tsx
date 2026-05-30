import { KeyRound, Loader2 } from 'lucide-react'
import { useState } from 'react'
import { api } from '../../lib/api'
import { SaveMessage, SettingsField, SettingsSection, settingsInputClass } from './SettingsSection'

export function PasswordSettingsForm() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')
    setError('')
    if (newPassword !== confirmPassword) {
      setError('Las contraseñas nuevas no coinciden')
      return
    }
    if (newPassword.length < 6) {
      setError('Mínimo 6 caracteres')
      return
    }
    setBusy(true)
    try {
      await api.settings.updatePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setMessage('Contraseña actualizada')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cambiar contraseña')
    } finally {
      setBusy(false)
    }
  }

  return (
    <SettingsSection
      title="Seguridad de la cuenta"
      description="Cambia tu contraseña de acceso"
      icon={<KeyRound className="w-5 h-5" />}
    >
      <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
        <SettingsField label="Contraseña actual">
          <input
            type="password"
            className={settingsInputClass()}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </SettingsField>
        <SettingsField label="Nueva contraseña">
          <input
            type="password"
            className={settingsInputClass()}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="new-password"
          />
        </SettingsField>
        <SettingsField label="Confirmar nueva contraseña">
          <input
            type="password"
            className={settingsInputClass()}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
          />
        </SettingsField>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-domo-cobalt text-domo-cobalt text-sm font-semibold hover:bg-domo-cobalt/10 disabled:opacity-60"
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}
          Actualizar contraseña
        </button>
        <SaveMessage message={message} error={error} />
      </form>
    </SettingsSection>
  )
}
