import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  Globe2,
  Home,
  Car,
  Droplets,
  Package,
  Users,
  Wifi,
  Wrench,
} from 'lucide-react'
import { ModuleCard } from '../../components/ModuleCard'
import { api } from '../../lib/api'
import type { ModuleInfo } from '../../types'

const moduleIcons: Record<string, React.ReactNode> = {
  residents: <Users className="w-6 h-6" />,
  administration: <Home className="w-6 h-6" />,
  security: <AlertTriangle className="w-6 h-6" />,
  marketplace: <Package className="w-6 h-6" />,
  automation: <Wifi className="w-6 h-6" />,
  community: <Users className="w-6 h-6" />,
  parking: <Car className="w-6 h-6" />,
  maintenance: <Wrench className="w-6 h-6" />,
  vendors: <Package className="w-6 h-6" />,
  utilities: <Droplets className="w-6 h-6" />,
}

const defaultModules: ModuleInfo[] = [
  { id: 'residents', name: 'Residentes', description: 'Directorio y unidades.', status: 'active' },
  { id: 'administration', name: 'Administración', description: 'Gastos y reservas.', status: 'active' },
  { id: 'security', name: 'Seguridad', description: 'Acceso y alertas.', status: 'active' },
  { id: 'marketplace', name: 'Marketplace', description: 'Comercio vecinal.', status: 'beta' },
  { id: 'automation', name: 'Automatización', description: 'IoT y domótica.', status: 'beta' },
  { id: 'community', name: 'Comunidad', description: 'Avisos y encuestas.', status: 'active' },
]

export function PlatformModules() {
  const [modules, setModules] = useState<ModuleInfo[]>(defaultModules)

  useEffect(() => {
    api.modules().then(setModules).catch(() => {})
  }, [])

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 flex items-start gap-4">
        <div className="p-3 rounded-xl bg-domo-cobalt/10">
          <Globe2 className="w-8 h-8 text-domo-cobalt" />
        </div>
        <div>
          <h3 className="font-bold text-lg text-domo-deepblue dark:text-domo-softwhite">Módulos globales</h3>
          <p className="text-sm text-domo-deepblue/60 mt-1 max-w-2xl">
            Activa o desactiva capacidades por edificio desde la ficha de cada comunidad. Aquí ves el catálogo completo de URBANDESK.
          </p>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {modules.map((mod) => (
          <ModuleCard
            key={mod.id}
            module={mod}
            icon={moduleIcons[mod.id] ?? <Globe2 className="w-6 h-6" />}
            path="/app/platform/edificios"
          />
        ))}
      </div>
    </div>
  )
}
