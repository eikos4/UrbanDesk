import { Check, Loader2, Settings } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { PasswordSettingsForm } from '../../components/settings/PasswordSettingsForm'
import { PreferencesSettingsForm } from '../../components/settings/PreferencesSettingsForm'
import { ProfileSettingsForm } from '../../components/settings/ProfileSettingsForm'
import { api } from '../../lib/api'
import type { PlanDefinition } from '../../types/platform'
import type { SettingsPayload, SettingsProfile } from '../../types/settings'

function formatPrice(price: number | null) {
  if (price === null) return 'A medida'
  if (price === 0) return 'Gratis'
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(price)
}

export function PlatformSettings() {
  const [plans, setPlans] = useState<PlanDefinition[]>([])
  const [account, setAccount] = useState<SettingsPayload | null>(null)
  const [loadingAccount, setLoadingAccount] = useState(true)

  const loadAccount = useCallback(() => {
    setLoadingAccount(true)
    api.settings
      .get()
      .then(setAccount)
      .catch(() => setAccount(null))
      .finally(() => setLoadingAccount(false))
  }, [])

  useEffect(() => {
    api.platform.plans().then((r) => setPlans(r.plans)).catch(() => {})
    loadAccount()
  }, [loadAccount])

  const handleProfileSaved = (profile: SettingsProfile) => {
    setAccount((a) => (a ? { ...a, profile } : a))
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-domo-cobalt/15">
          <Settings className="w-6 h-6 text-domo-cobalt" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt">Plataforma</p>
          <h3 className="text-xl font-bold text-domo-deepblue dark:text-domo-softwhite mt-0.5">
            Configuración global
          </h3>
          <p className="text-sm text-secondary mt-1">Tu cuenta de operador y parámetros del sistema</p>
        </div>
      </div>

      {loadingAccount ? (
        <div className="glass-panel p-8 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-domo-cobalt" />
        </div>
      ) : account ? (
        <>
          <ProfileSettingsForm profile={account.profile} onSaved={handleProfileSaved} />
          <PreferencesSettingsForm
            profile={account.profile}
            onSaved={(preferences) =>
              setAccount((a) => (a ? { ...a, profile: { ...a.profile, preferences } } : a))
            }
          />
          <PasswordSettingsForm />
        </>
      ) : null}

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-domo-cobalt mb-1">Suscripciones</p>
        <h3 className="text-lg font-bold text-domo-deepblue dark:text-domo-softwhite">Planes por edificio</h3>
        <p className="text-sm text-secondary mt-1">
          Límites y módulos por defecto al crear una comunidad.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className={`glass-panel p-6 flex flex-col ${
              plan.id === 'smart' ? 'border-domo-cobalt/40 ring-1 ring-domo-cobalt/20' : ''
            }`}
          >
            {plan.id === 'smart' && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-domo-cobalt mb-2">
                Más popular
              </span>
            )}
            <h4 className="text-lg font-bold text-domo-deepblue dark:text-domo-softwhite">{plan.name}</h4>
            <p className="text-2xl font-bold text-domo-cobalt mt-2">{formatPrice(plan.monthlyPrice)}</p>
            {plan.monthlyPrice !== null && plan.monthlyPrice > 0 && (
              <p className="text-xs text-secondary">/ mes</p>
            )}
            <ul className="mt-6 space-y-2 flex-1 text-sm">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-domo-cobalt shrink-0" />
                Hasta {plan.maxUnits} unidades
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-domo-cobalt shrink-0" />
                {plan.maxIot > 0 ? `${plan.maxIot} dispositivos IoT` : 'Sin IoT'}
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-domo-cobalt shrink-0" />
                {plan.defaultModules.length} módulos incluidos
              </li>
            </ul>
            <div className="mt-4 pt-4 border-t border-domo-deepblue/10 dark:border-white/10">
              <p className="text-[10px] font-bold uppercase text-secondary mb-2">Módulos default</p>
              <div className="flex flex-wrap gap-1">
                {plan.defaultModules.map((m) => (
                  <span
                    key={m}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-domo-cobalt/10 text-domo-cobalt font-medium"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel p-6">
        <h4 className="font-bold text-domo-deepblue dark:text-domo-softwhite">Parámetros del sistema</h4>
        <ul className="mt-4 space-y-2 text-sm text-secondary">
          <li>Multi-tenant por edificio (aislamiento de datos)</li>
          <li>JWT con expiración configurable vía variable de entorno</li>
          <li>Roles: plataforma, edificio, recepción y residente</li>
          <li>Facturación automática — próxima fase</li>
        </ul>
      </div>
    </div>
  )
}
