import type { ReactNode } from 'react'

export function ReceptionPanel({
  title,
  subtitle,
  children,
  className = '',
  action,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  className?: string
  action?: ReactNode
}) {
  return (
    <section
      className={`rounded-2xl border border-white/[0.08] bg-[#0d1420]/80 backdrop-blur-sm p-4 ${className}`}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-bold text-white/95">{title}</h3>
          {subtitle && <p className="text-[10px] text-white/40 mt-0.5">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function MetricPill({
  label,
  value,
  trend,
  icon,
}: {
  label: string
  value: string | number
  trend?: string
  icon?: ReactNode
}) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
      <div className="flex items-center justify-between gap-2 mb-2">
        {icon}
        {trend && (
          <span className="text-[10px] font-bold text-emerald-400">{trend}</span>
        )}
      </div>
      <p className="text-xl font-bold text-white tabular-nums">{value}</p>
      <p className="text-[10px] text-white/45 mt-0.5 leading-tight">{label}</p>
    </div>
  )
}
