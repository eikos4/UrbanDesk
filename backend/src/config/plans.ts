import type { BuildingPlan } from '../types/platform.js'

export const MODULE_CATALOG = [
  { id: 'residents', name: 'Residentes', description: 'Directorio y unidades' },
  { id: 'administration', name: 'Administración', description: 'Gastos comunes y reservas' },
  { id: 'security', name: 'Seguridad', description: 'Accesos y alertas' },
  { id: 'marketplace', name: 'Marketplace', description: 'Comercio vecinal' },
  { id: 'automation', name: 'Automatización', description: 'IoT y domótica' },
  { id: 'community', name: 'Comunidad', description: 'Avisos y encuestas' },
  { id: 'parking', name: 'Estacionamiento', description: 'Plazas, visitas vehiculares y control en recepción' },
  { id: 'maintenance', name: 'Mantenimiento', description: 'Tickets de fallas y seguimiento operativo' },
  { id: 'vendors', name: 'Proveedores', description: 'Directorio de contratistas y servicios del edificio' },
  { id: 'complaints', name: 'Reclamos', description: 'Reclamos, sugerencias y felicitaciones de residentes' },
  {
    id: 'utilities',
    name: 'Servicios',
    description: 'Consumo eléctrico e hídrico, comparativas y detección de fugas',
  },
] as const

export const PLAN_CONFIG: Record<
  BuildingPlan,
  { name: string; maxUnits: number; maxIot: number; monthlyPrice: number | null; defaultModules: string[] }
> = {
  resident: {
    name: 'Residente',
    maxUnits: 50,
    maxIot: 0,
    monthlyPrice: 0,
    defaultModules: ['residents', 'community'],
  },
  smart: {
    name: 'Edificio Smart',
    maxUnits: 120,
    maxIot: 100,
    monthlyPrice: 49_990,
    defaultModules: [
      'residents',
      'administration',
      'security',
      'parking',
      'maintenance',
      'vendors',
      'complaints',
      'utilities',
      'marketplace',
      'community',
    ],
  },
  enterprise: {
    name: 'Enterprise',
    maxUnits: 500,
    maxIot: 500,
    monthlyPrice: null,
    defaultModules: MODULE_CATALOG.map((m) => m.id),
  },
}
