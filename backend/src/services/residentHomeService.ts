import { pool } from '../config/db.js'
import type { AuthScope } from '../types/security.js'
import type { ResidentHomePayload, ResidentNotification } from '../types/residentHome.js'
import { listAnnouncements } from './communityService.js'
import { listListings, getMarketplaceStats } from './marketplaceService.js'
import { listParcels } from './receptionService.js'
import { listDocumentsForResident } from './documentSignatureService.js'
import { listMyCharges, listMyReservations } from './residentPortalService.js'
import { getSecurityStats, listVisits } from './securityService.js'
import { listComplaints } from './complaintsService.js'

function toCommunityScope(scope: AuthScope) {
  return {
    role: scope.role as 'building' | 'resident',
    userId: scope.userId,
    buildingId: scope.buildingId,
    name: scope.name,
  }
}

function toMarketplaceScope(scope: AuthScope) {
  return {
    role: scope.role as 'building' | 'resident',
    userId: scope.userId,
    buildingId: scope.buildingId,
  }
}

export async function listResidentNotifications(
  scope: AuthScope,
  limit = 10
): Promise<ResidentNotification[]> {
  const { rows } = await pool.query(
    `SELECT id, kind, title, message, ref_id AS "refId", read, created_at::text AS "createdAt"
     FROM resident_notifications
     WHERE resident_id = $1 AND building_id = $2
     ORDER BY read ASC, created_at DESC
     LIMIT $3`,
    [scope.userId, scope.buildingId, limit]
  )
  return rows
}

export async function markNotificationRead(
  scope: AuthScope,
  notificationId: string
): Promise<boolean> {
  const { rowCount } = await pool.query(
    `UPDATE resident_notifications SET read = TRUE
     WHERE id = $1 AND resident_id = $2 AND building_id = $3`,
    [notificationId, scope.userId, scope.buildingId]
  )
  return (rowCount ?? 0) > 0
}

export async function getResidentHome(scope: AuthScope): Promise<ResidentHomePayload> {
  if (scope.role !== 'resident') {
    throw new Error('Solo disponible para residentes')
  }

  const communityScope = toCommunityScope(scope)
  const marketScope = toMarketplaceScope(scope)

  const [
    buildingRes,
    securityStats,
    parcels,
    visits,
    announcements,
    marketplace,
    notifications,
    marketStats,
    charges,
    reservations,
    documents,
    complaints,
  ] = await Promise.all([
      pool.query<{
        id: string
        name: string
        address: string
        city: string
        unit_number: string | null
      }>(
        `SELECT b.id, b.name, b.address, b.city, un.number AS unit_number
         FROM buildings b
         LEFT JOIN users u ON u.id = $1 AND u.building_id = b.id
         LEFT JOIN units un ON un.id = u.unit_id
         WHERE b.id = $2`,
        [scope.userId, scope.buildingId]
      ),
      getSecurityStats(scope),
      listParcels(scope, 'active'),
      listVisits(scope),
      listAnnouncements(communityScope),
      listListings(marketScope),
      listResidentNotifications(scope, 8),
      getMarketplaceStats(marketScope),
      listMyCharges(scope),
      listMyReservations(scope),
      listDocumentsForResident(scope),
      listComplaints(scope),
    ])

  const b = buildingRes.rows[0]
  const activeVisits = visits.filter((v) => v.status === 'expected' || v.status === 'checked_in')
  const parcelsWaiting = parcels.filter((p) => p.status === 'pending' || p.status === 'notified')
  const pendingCharges = charges.filter((c) => c.status === 'pending')
  const upcomingReservations = reservations.filter(
    (r) => r.status === 'pending' || r.status === 'confirmed'
  )
  const openComplaints = complaints.filter(
    (c) => !['closed', 'cancelled', 'resolved'].includes(c.status)
  )

  return {
    building: {
      id: b?.id ?? scope.buildingId,
      name: b?.name ?? 'Mi edificio',
      address: b?.address ?? '',
      city: b?.city ?? '',
      unitNumber: b?.unit_number ?? null,
    },
    stats: {
      parcelsWaiting: parcelsWaiting.length,
      visitsExpected: securityStats.visitsExpected,
      visitsInBuilding: securityStats.visitsCheckedIn,
      unreadNotifications: notifications.filter((n) => !n.read).length,
      marketplaceActive: marketStats.activeListings,
      announcementsCount: announcements.length,
      pendingPayments: pendingCharges.length,
      pendingPaymentsAmount: pendingCharges.reduce((s, c) => s + c.amount, 0),
      upcomingReservations: upcomingReservations.length,
      documentsCount: documents.length,
      openComplaints: openComplaints.length,
    },
    notifications,
    parcels: parcelsWaiting,
    visits: activeVisits.slice(0, 8),
    announcements: announcements.slice(0, 5),
    marketplace: marketplace.filter((l) => l.sellerId !== scope.userId).slice(0, 6),
    charges: charges.slice(0, 5),
    reservations: upcomingReservations.slice(0, 5),
    documents: documents.slice(0, 5),
    complaints: complaints.slice(0, 5),
  }
}
