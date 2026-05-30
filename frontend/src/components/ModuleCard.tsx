import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ModuleInfo } from '../types'

const statusLabels: Record<ModuleInfo['status'], string> = {
  active: 'Activo',
  beta: 'Beta',
  coming_soon: 'Próximamente',
}

const statusColors: Record<ModuleInfo['status'], string> = {
  active: 'bg-domo-cobalt/15 text-domo-cobalt',
  beta: 'bg-domo-cobalt/10 text-domo-cobalt/80',
  coming_soon: 'bg-domo-black/5 text-domo-gray',
}

interface ModuleCardProps {
  module: ModuleInfo
  icon: React.ReactNode
  path: string
}

export function ModuleCard({ module, icon, path }: ModuleCardProps) {
  const disabled = module.status === 'coming_soon'

  const content = (
    <div
      className={`glass-panel p-5 h-full flex flex-col group transition-all duration-300 ${
        disabled ? 'opacity-60 cursor-not-allowed' : 'hover:border-domo-cobalt/40 hover:glow-cobalt cursor-pointer'
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="p-3 rounded-xl bg-domo-cobalt/10 text-domo-cobalt">{icon}</div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-lg ${statusColors[module.status]}`}>
          {statusLabels[module.status]}
        </span>
      </div>
      <h3 className="mt-4 font-semibold text-lg text-domo-deepblue dark:text-domo-softwhite">{module.name}</h3>
      <p className="mt-2 text-sm text-domo-deepblue/70 dark:text-domo-softwhite/60 flex-1">{module.description}</p>
      {!disabled && (
        <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-domo-cobalt group-hover:gap-2 transition-all">
          Abrir módulo <ArrowRight className="w-4 h-4" />
        </span>
      )}
    </div>
  )

  if (disabled) return content
  return <Link to={path}>{content}</Link>
}
