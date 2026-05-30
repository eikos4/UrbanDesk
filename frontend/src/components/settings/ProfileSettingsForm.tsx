import { Loader2, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { SettingsProfile } from '../../types/settings'
import type { UserRole } from '../../types/auth'
import {
  SaveMessage,
  SettingsField,
  SettingsSection,
  settingsInputClass,
} from './SettingsSection'

interface ProfileSettingsFormProps {
  profile: SettingsProfile
  onSaved: (profile: SettingsProfile) => void
}

export function ProfileSettingsForm({ profile, onSaved }: ProfileSettingsFormProps) {
  const role = profile.role
  const [name, setName] = useState(profile.name)
  const [phone, setPhone] = useState(profile.phone)
  const [emergencyContact, setEmergencyContact] = useState(profile.emergencyContact)
  const [vehiclePlate, setVehiclePlate] = useState(profile.vehiclePlate)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    setName(profile.name)
    setPhone(profile.phone)
    setEmergencyContact(profile.emergencyContact)
    setVehiclePlate(profile.vehiclePlate)
  }, [profile])

  const showResidentFields = role === 'resident'
  const showPhone = role === 'resident' || role === 'building' || role === 'reception'

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    setError('')
    try {
      const { profile: updated } = await api.settings.updateProfile({
        name,
        ...(showPhone ? { phone } : {}),
        ...(showResidentFields ? { emergencyContact, vehiclePlate } : {}),
      })
      onSaved(updated)
      setMessage('Perfil actualizado correctamente')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al guardar')
    } finally {
      setBusy(false)
    }
  }

  return (
    <SettingsSection
      title="Mi perfil"
      description="Datos de tu cuenta en URBANDESK"
      icon={<User className="w-5 h-5" />}
    >
      <div className="mb-4 p-3 rounded-xl bg-domo-cobalt/5 border border-domo-cobalt/15 text-sm">
        <p className="text-domo-deepblue dark:text-domo-softwhite">
          <span className="font-semibold">{profile.email}</span>
          <span className="text-secondary"> · {roleLabel(role)}</span>
        </p>
        {profile.community && <p className="text-secondary mt-1">{profile.community}</p>}
        {profile.unit && (
          <p className="text-domo-cobalt font-medium mt-1">
            Departamento {profile.unit.number}
            {profile.unit.floor != null ? ` · Piso ${profile.unit.floor}` : ''}
          </p>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <SettingsField label="Nombre completo">
          <input
            className={settingsInputClass()}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </SettingsField>

        {showPhone && (
          <SettingsField label="Teléfono de contacto">
            <input
              className={settingsInputClass()}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+56 9 ..."
            />
          </SettingsField>
        )}

        {showResidentFields && (
          <>
            <SettingsField label="Contacto de emergencia">
              <input
                className={settingsInputClass()}
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                placeholder="Nombre y teléfono"
              />
            </SettingsField>
            <SettingsField label="Patente vehículo">
              <input
                className={settingsInputClass()}
                value={vehiclePlate}
                onChange={(e) => setVehiclePlate(e.target.value)}
                placeholder="ABCD12"
              />
            </SettingsField>
          </>
        )}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-domo-cobalt text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
        >
          {busy && <Loader2 className="w-4 h-4 animate-spin" />}
          Guardar perfil
        </button>
        <SaveMessage message={message} error={error} />
      </form>
    </SettingsSection>
  )
}

function roleLabel(role: UserRole) {
  switch (role) {
    case 'platform':
      return 'Administrador plataforma'
    case 'building':
      return 'Administrador edificio'
    case 'reception':
      return 'Recepción / conserjería'
    case 'resident':
      return 'Residente'
  }
}
