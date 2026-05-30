import type { ReactNode } from 'react'

export function SettingsSection({
  title,
  description,
  children,
  icon,
}: {
  title: string
  description?: string
  children: ReactNode
  icon?: ReactNode
}) {
  return (
    <section className="glass-panel p-6">
      <div className="flex items-start gap-3 mb-5">
        {icon && <div className="p-2 rounded-xl bg-domo-cobalt/10 text-domo-cobalt shrink-0">{icon}</div>}
        <div>
          <h3 className="font-semibold text-lg text-domo-deepblue dark:text-domo-softwhite">{title}</h3>
          {description && <p className="text-sm text-secondary mt-0.5">{description}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}

export function SettingsToggle({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string
  description?: string
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-domo-deepblue/8 dark:border-white/8 last:border-0">
      <div>
        <p className="font-medium text-domo-deepblue dark:text-domo-softwhite">{label}</p>
        {description && <p className="text-sm text-secondary mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
          checked ? 'bg-domo-cobalt' : 'bg-domo-deepblue/20 dark:bg-white/20'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : ''
          }`}
        />
      </button>
    </div>
  )
}

export function SettingsField({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div>
      <label className="block text-xs font-bold uppercase tracking-wider text-domo-deepblue/60 dark:text-domo-softwhite/50 mb-1.5">
        {label}
      </label>
      {children}
    </div>
  )
}

export function settingsInputClass() {
  return 'w-full px-4 py-2.5 rounded-xl border border-domo-deepblue/15 dark:border-white/10 bg-domo-softwhite/50 dark:bg-white/5 text-domo-deepblue dark:text-domo-softwhite outline-none focus:border-domo-cobalt/50 focus:ring-2 focus:ring-domo-cobalt/20'
}

export function SaveMessage({ message, error }: { message?: string; error?: string }) {
  if (!message && !error) return null
  return (
    <p
      className={`text-sm mt-3 ${error ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}
    >
      {error ?? message}
    </p>
  )
}
