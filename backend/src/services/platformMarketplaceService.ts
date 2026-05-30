import { pool } from '../config/db.js'
import type { MarketplaceListingWithBuilding, PlatformMarketplaceStats } from '../types/marketplace.js'

const listingWithBuildingSelect = `
  SELECT l.id, l.title, COALESCE(l.description, '') AS description, l.price, l.category,
         l.status, COALESCE(l.contact_phone, '') AS "contactPhone",
         l.seller_id::text AS "sellerId", u.name AS "sellerName",
         un.number AS "unitNumber",
         l.building_id AS "buildingId", b.name AS "buildingName",
         l.created_at::text AS "createdAt", l.updated_at::text AS "updatedAt"
  FROM marketplace_listings l
  JOIN users u ON u.id = l.seller_id
  JOIN buildings b ON b.id = l.building_id
  LEFT JOIN units un ON un.id = u.unit_id
`

export async function getPlatformMarketplaceStats(): Promise<PlatformMarketplaceStats> {
  const { rows } = await pool.query<{
    active: string
    sold: string
    hidden: string
    buildings: string
    total: string
  }>(
    `SELECT
       (SELECT COUNT(*)::text FROM marketplace_listings WHERE status = 'active') AS active,
       (SELECT COUNT(*)::text FROM marketplace_listings WHERE status = 'sold') AS sold,
       (SELECT COUNT(*)::text FROM marketplace_listings WHERE status = 'hidden') AS hidden,
       (SELECT COUNT(DISTINCT building_id)::text FROM marketplace_listings) AS buildings,
       (SELECT COUNT(*)::text FROM marketplace_listings) AS total`
  )
  const r = rows[0]
  return {
    activeListings: Number(r?.active ?? 0),
    soldCount: Number(r?.sold ?? 0),
    hiddenCount: Number(r?.hidden ?? 0),
    buildingsActive: Number(r?.buildings ?? 0),
    totalListings: Number(r?.total ?? 0),
  }
}

export async function listPlatformListings(opts?: {
  buildingId?: string
  category?: string
  search?: string
  status?: string
  limit?: number
}): Promise<MarketplaceListingWithBuilding[]> {
  const params: unknown[] = []
  const conditions: string[] = []

  if (opts?.buildingId) {
    params.push(opts.buildingId)
    conditions.push(`l.building_id = $${params.length}`)
  }
  if (opts?.status) {
    params.push(opts.status)
    conditions.push(`l.status = $${params.length}`)
  }
  if (opts?.category) {
    params.push(opts.category)
    conditions.push(`l.category = $${params.length}`)
  }
  if (opts?.search?.trim()) {
    params.push(`%${opts.search.trim().toLowerCase()}%`)
    conditions.push(
      `(LOWER(l.title) LIKE $${params.length} OR LOWER(l.description) LIKE $${params.length} OR LOWER(b.name) LIKE $${params.length})`
    )
  }

  let query = listingWithBuildingSelect
  if (conditions.length) query += ` WHERE ${conditions.join(' AND ')}`
  query += ` ORDER BY l.updated_at DESC`
  if (opts?.limit) {
    params.push(opts.limit)
    query += ` LIMIT $${params.length}`
  }

  const { rows } = await pool.query(query, params)
  return rows
}
