import type { LucideIcon } from 'lucide-react'

interface ModulePageProps {
  title: string
  description: string
  icon: LucideIcon
  features: string[]
}

export function ModulePage({ title, description, icon: Icon, features }: ModulePageProps) {
  return (
    <div className="space-y-6">
      <div className="glass-panel p-8 flex flex-col md:flex-row md:items-center gap-6">
        <div className="p-4 rounded-2xl bg-domo-cobalt/10 glow-cobalt w-fit">
          <Icon className="w-12 h-12 text-domo-cobalt" />
        </div>
        <div>
          <h3 className="text-xl font-bold">{title}</h3>
          <p className="mt-2 opacity-70 max-w-2xl">{description}</p>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {features.map((feature) => (
          <div key={feature} className="glass-panel p-5 flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-domo-cobalt shrink-0" />
            <span className="text-sm font-medium">{feature}</span>
          </div>
        ))}
      </div>
      <div className="glass-panel p-6 border-dashed border-2 border-domo-cobalt/25 text-center">
        <p className="text-sm opacity-60">Módulo en desarrollo — arquitectura modular por comunidad.</p>
      </div>
    </div>
  )
}
