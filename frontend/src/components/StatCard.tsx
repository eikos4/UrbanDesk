import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  trend?: string
  sub?: ReactNode
  accent?: boolean
}

export function StatCard({ label, value, icon: Icon, trend, sub, accent }: StatCardProps) {
  return (
    <div className={`glass-panel p-5 animate-fade-in hover:scale-[1.02] ${accent ? 'glow-cobalt border-domo-cobalt/40' : ''}`}>
      <div className="flex items-start justify-between">
        <div className={`p-2.5 rounded-xl ${accent ? 'bg-domo-cobalt/15' : 'bg-domo-cobalt/10'}`}>
          <Icon className="w-5 h-5 text-domo-cobalt" />
        </div>
        {trend && (
          <span className="text-xs font-mono text-domo-cobalt bg-domo-cobalt/10 px-2 py-1 rounded-lg">{trend}</span>
        )}
      </div>
      <p className="mt-4 text-2xl font-bold tracking-tight text-domo-deepblue dark:text-domo-softwhite">{value}</p>
      <p className="mt-1 text-sm text-domo-deepblue/70 dark:text-domo-softwhite/60">{label}</p>
      {sub && <div className="mt-2">{sub}</div>}
    </div>
  )
}
