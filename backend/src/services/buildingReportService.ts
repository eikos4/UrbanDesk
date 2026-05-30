import type { AuthScope } from '../types/security.js'
import type { BuildingReportPayload } from '../types/buildingReport.js'
import { getAdministrationStats } from './administrationService.js'
import { getAutomationStats, toAutomationScope } from './automationService.js'
import { getCommunityStats, toCommunityScope } from './communityService.js'
import { getComplaintStats, listComplaints } from './complaintsService.js'
import { getBuildingModules } from './dashboardService.js'
import { getMaintenanceStats, listTickets } from './maintenanceService.js'
import { getMarketplaceStats, toMarketplaceScope } from './marketplaceService.js'
import { getParkingDesk } from './parkingService.js'
import { getReceptionDesk } from './receptionService.js'
import { getResidentsStats } from './residentsService.js'
import { getSecurityStats } from './securityService.js'
import { getVendorStats } from './vendorsService.js'

function isModuleEnabled(
  modules: { id: string; status: string }[],
  id: string
): boolean {
  const m = modules.find((x) => x.id === id)
  return !!m && m.status !== 'coming_soon'
}

export async function getBuildingReport(scope: AuthScope): Promise<BuildingReportPayload> {
  if (scope.role !== 'building') {
    throw new Error('Solo administradores del edificio pueden generar este informe')
  }

  const modules = await getBuildingModules(scope.buildingId)
  const enabled = (id: string) => isModuleEnabled(modules, id)

  const desk = await getReceptionDesk(scope)
  const residents = await getResidentsStats(scope.buildingId)
  const security = await getSecurityStats(scope)

  const [
    parking,
    maintenance,
    maintenanceOpen,
    complaints,
    complaintsOpen,
    administration,
    community,
    marketplace,
    automation,
    vendors,
  ] = await Promise.all([
    enabled('parking')
      ? getParkingDesk(scope).then((d) => d.stats).catch(() => null)
      : Promise.resolve(null),
    enabled('maintenance')
      ? getMaintenanceStats(scope).catch(() => null)
      : Promise.resolve(null),
    enabled('maintenance')
      ? listTickets(scope, { status: 'open' })
          .then((list) =>
            list
              .filter((t) => (t.ticketKind ?? 'maintenance') === 'maintenance')
              .slice(0, 8)
              .map((t) => ({
                id: t.id,
                code: t.referenceCode ?? t.id.slice(0, 8),
                title: t.title,
                status: t.status,
                priority: t.priority,
                category: t.category,
                unitNumber: t.unitNumber,
                createdAt: t.createdAt,
              }))
          )
          .catch(() => [])
      : Promise.resolve([]),
    enabled('complaints')
      ? getComplaintStats(scope).catch(() => null)
      : Promise.resolve(null),
    enabled('complaints')
      ? listComplaints(scope)
          .then((list) =>
            list
              .filter((c) => !['closed', 'cancelled', 'resolved'].includes(c.status))
              .slice(0, 8)
              .map((c) => ({
                id: c.id,
                code: c.referenceCode || c.id.slice(0, 8),
                title: c.title,
                status: c.status,
                kind: c.ticketKind,
                unitNumber: c.unitNumber,
                createdAt: c.createdAt,
              }))
          )
          .catch(() => [])
      : Promise.resolve([]),
    enabled('administration')
      ? getAdministrationStats(scope.buildingId).catch(() => null)
      : Promise.resolve(null),
    enabled('community')
      ? (() => {
          const cs = toCommunityScope(scope)
          return cs ? getCommunityStats(cs).catch(() => null) : Promise.resolve(null)
        })()
      : Promise.resolve(null),
    enabled('marketplace')
      ? (() => {
          const ms = toMarketplaceScope(scope)
          return ms ? getMarketplaceStats(ms).catch(() => null) : Promise.resolve(null)
        })()
      : Promise.resolve(null),
    enabled('automation')
      ? (() => {
          const as = toAutomationScope(scope)
          return as ? getAutomationStats(as).catch(() => null) : Promise.resolve(null)
        })()
      : Promise.resolve(null),
    enabled('vendors')
      ? getVendorStats(scope).catch(() => null)
      : Promise.resolve(null),
  ])

  const b = desk.building

  return {
    generatedAt: new Date().toISOString(),
    generatedBy: scope.name,
    building: {
      name: b.name,
      address: b.address,
      city: b.city,
      unitsCount: b.unitsCount,
    },
    modules: modules
      .filter((m) => m.status !== 'coming_soon')
      .map((m) => ({ id: m.id, name: m.name, status: m.status })),
    residents,
    reception: desk.stats,
    security,
    parking,
    maintenance,
    maintenanceOpen,
    complaints,
    complaintsOpen,
    administration,
    community,
    marketplace,
    automation,
    vendors,
    visits: desk.visits.slice(0, 12).map((v) => ({
      visitorName: v.visitorName,
      status: v.status,
      unitNumber: v.unitNumber,
      hostName: v.hostName,
      expectedAt: v.expectedAt,
    })),
    parcels: desk.parcels.slice(0, 12).map((p) => ({
      carrier: p.carrier,
      description: p.description,
      status: p.status,
      residentName: p.residentName,
      unitNumber: p.unitNumber,
    })),
    recentActivity: desk.recentActivity.slice(0, 15).map((a) => ({
      message: a.message,
      actorName: a.actorName,
      createdAt: a.createdAt,
    })),
  }
}
