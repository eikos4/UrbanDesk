import { pool } from '../config/db.js'
import { countOpenTickets } from './maintenanceService.js'

export async function getBuildingDashboardStats(buildingId: string) {
  const [residents, units, modules, openTickets] = await Promise.all([
    pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM users
       WHERE building_id = $1 AND role = 'resident' AND active = true`,
      [buildingId]
    ),
    pool.query<{ count: string }>(
      `SELECT units_count::text AS count FROM buildings WHERE id = $1`,
      [buildingId]
    ),
    pool.query(
      `SELECT module_id, enabled FROM building_modules WHERE building_id = $1`,
      [buildingId]
    ),
    countOpenTickets(buildingId).catch(() => 0),
  ])

  const enabledModules = new Set(
    modules.rows.filter((m) => m.enabled).map((m) => m.module_id)
  )

  return {
    residents: Number(residents.rows[0]?.count ?? 0),
    units: Number(units.rows[0]?.count ?? 0),
    openTickets: enabledModules.has('maintenance') ? openTickets : 0,
    securityAlerts: enabledModules.has('security') ? 2 : 0,
    marketplaceItems: enabledModules.has('marketplace') ? 34 : 0,
    automationDevices: enabledModules.has('automation') ? 86 : 0,
  }
}

export async function getBuildingModules(buildingId: string) {
  const allModules = [
    { id: 'residents', name: 'Residentes', description: 'Directorio y unidades.', status: 'active' as const },
    { id: 'administration', name: 'Administración', description: 'Gastos y reservas.', status: 'active' as const },
    { id: 'security', name: 'Seguridad', description: 'Acceso y alertas.', status: 'active' as const },
    { id: 'marketplace', name: 'Marketplace', description: 'Comercio vecinal.', status: 'beta' as const },
    { id: 'automation', name: 'Automatización', description: 'IoT y domótica.', status: 'beta' as const },
    { id: 'community', name: 'Comunidad', description: 'Avisos y encuestas.', status: 'active' as const },
    { id: 'parking', name: 'Estacionamiento', description: 'Plazas y control vehicular.', status: 'active' as const },
    { id: 'maintenance', name: 'Mantenimiento', description: 'Tickets y fallas.', status: 'active' as const },
    { id: 'vendors', name: 'Proveedores', description: 'Contratistas del edificio.', status: 'active' as const },
    { id: 'complaints', name: 'Reclamos', description: 'Reclamos y sugerencias.', status: 'active' as const },
    {
      id: 'utilities',
      name: 'Servicios',
      description: 'Consumo eléctrico e hídrico.',
      status: 'beta' as const,
    },
  ]

  const { rows } = await pool.query<{ module_id: string; enabled: boolean }>(
    `SELECT module_id, enabled FROM building_modules WHERE building_id = $1`,
    [buildingId]
  )
  const enabled = new Set(rows.filter((r) => r.enabled).map((r) => r.module_id))

  return allModules.map((m) => ({
    ...m,
    status: enabled.has(m.id) ? m.status : ('coming_soon' as const),
  }))
}
