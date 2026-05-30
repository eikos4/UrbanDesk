import { pool } from '../config/db.js'
import type {
  CreateListingInput,
  MarketplaceListing,
  MarketplaceScope,
  MarketplaceStats,
  UpdateListingInput,
} from '../types/marketplace.js'

function nextId(): string {
  return `lst-${Date.now().toString(36)}`
}

const listingSelect = `
  SELECT l.id, l.title, COALESCE(l.description, '') AS description, l.price, l.category,
         l.status, COALESCE(l.contact_phone, '') AS "contactPhone",
         l.seller_id::text AS "sellerId", u.name AS "sellerName",
         un.number AS "unitNumber",
         l.created_at::text AS "createdAt", l.updated_at::text AS "updatedAt"
  FROM marketplace_listings l
  JOIN users u ON u.id = l.seller_id
  LEFT JOIN units un ON un.id = u.unit_id
`

export async function getMarketplaceStats(scope: MarketplaceScope): Promise<MarketplaceStats> {
  const { rows } = await pool.query<{
    active: string
    mine: string
    sold: string
    hidden: string
    value: string
  }>(
    `SELECT
       (SELECT COUNT(*)::text FROM marketplace_listings
        WHERE building_id = $1 AND status = 'active') AS active,
       (SELECT COUNT(*)::text FROM marketplace_listings
        WHERE building_id = $1 AND seller_id = $2) AS mine,
       (SELECT COUNT(*)::text FROM marketplace_listings
        WHERE building_id = $1 AND status = 'sold') AS sold,
       (SELECT COUNT(*)::text FROM marketplace_listings
        WHERE building_id = $1 AND status = 'hidden') AS hidden,
       (SELECT COALESCE(SUM(price), 0)::text FROM marketplace_listings
        WHERE building_id = $1 AND status = 'active') AS value`,
    [scope.buildingId, scope.userId]
  )
  const r = rows[0]
  return {
    activeListings: Number(r?.active ?? 0),
    myListings: Number(r?.mine ?? 0),
    soldCount: Number(r?.sold ?? 0),
    hiddenCount: Number(r?.hidden ?? 0),
    totalValue: Number(r?.value ?? 0),
  }
}

export async function listListings(
  scope: MarketplaceScope,
  opts?: {
    category?: string
    search?: string
    mine?: boolean
    allStatuses?: boolean
    moderation?: boolean
    status?: string
  }
): Promise<MarketplaceListing[]> {
  const params: unknown[] = [scope.buildingId]
  const conditions: string[] = []

  if (opts?.mine) {
    params.push(scope.userId)
    conditions.push(`l.seller_id = $${params.length}`)
    if (!opts.allStatuses) {
      conditions.push(`l.status = 'active'`)
    }
  } else if (opts?.moderation && scope.role === 'building') {
    /* todas las publicaciones del edificio, cualquier estado */
  } else if (opts?.status) {
    params.push(opts.status)
    conditions.push(`l.status = $${params.length}`)
  } else {
    conditions.push(`l.status = 'active'`)
  }

  if (opts?.category) {
    params.push(opts.category)
    conditions.push(`l.category = $${params.length}`)
  }
  if (opts?.search?.trim()) {
    params.push(`%${opts.search.trim().toLowerCase()}%`)
    conditions.push(
      `(LOWER(l.title) LIKE $${params.length} OR LOWER(l.description) LIKE $${params.length})`
    )
  }

  let query = `${listingSelect} WHERE l.building_id = $1`
  if (conditions.length) query += ` AND ${conditions.join(' AND ')}`
  query += ` ORDER BY l.updated_at DESC`

  const { rows } = await pool.query(query, params)
  return rows
}

export async function getListingById(
  scope: MarketplaceScope,
  id: string
): Promise<MarketplaceListing | null> {
  const { rows } = await pool.query(
    `${listingSelect} WHERE l.building_id = $1 AND l.id = $2`,
    [scope.buildingId, id]
  )
  const item = rows[0] as MarketplaceListing | undefined
  if (!item) return null
  if (item.status === 'hidden' && scope.role !== 'building' && item.sellerId !== scope.userId) {
    return null
  }
  if (item.status !== 'active' && item.sellerId !== scope.userId && scope.role !== 'building') {
    return null
  }
  return item
}

export async function createListing(
  scope: MarketplaceScope,
  input: CreateListingInput
): Promise<MarketplaceListing> {
  if (scope.role !== 'resident' && scope.role !== 'building') {
    throw new Error('No autorizado')
  }

  const id = nextId()
  await pool.query(
    `INSERT INTO marketplace_listings (id, building_id, seller_id, title, description, price, category, contact_phone)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      id,
      scope.buildingId,
      scope.userId,
      input.title,
      input.description ?? '',
      input.price,
      input.category,
      input.contactPhone ?? '',
    ]
  )

  return (await getListingById(scope, id))!
}

export async function updateListing(
  scope: MarketplaceScope,
  id: string,
  input: UpdateListingInput
): Promise<MarketplaceListing | null> {
  const existing = await pool.query(
    `SELECT seller_id::text, status FROM marketplace_listings WHERE id = $1 AND building_id = $2`,
    [id, scope.buildingId]
  )
  if (!existing.rowCount) return null

  const sellerId = existing.rows[0].seller_id as string
  const isOwner = sellerId === scope.userId
  const isAdmin = scope.role === 'building'

  if (!isOwner && !isAdmin) return null

  if (!isAdmin && input.status === 'hidden') {
    throw new Error('No puedes ocultar publicaciones')
  }

  if (!isAdmin && input.status && !['active', 'sold'].includes(input.status)) {
    throw new Error('Estado no permitido')
  }

  const fields: string[] = ['updated_at = NOW()']
  const params: unknown[] = [id, scope.buildingId]

  const setField = (col: string, val: unknown) => {
    params.push(val)
    fields.push(`${col} = $${params.length}`)
  }

  if (input.title) setField('title', input.title)
  if (input.description !== undefined) setField('description', input.description)
  if (input.price != null) setField('price', input.price)
  if (input.category) setField('category', input.category)
  if (input.contactPhone !== undefined) setField('contact_phone', input.contactPhone)
  if (input.status && (isAdmin || (isOwner && input.status !== 'hidden'))) {
    setField('status', input.status)
  }

  if (fields.length === 1) return getListingById(scope, id)

  await pool.query(
    `UPDATE marketplace_listings SET ${fields.join(', ')} WHERE id = $1 AND building_id = $2`,
    params
  )

  return getListingById(scope, id)
}

export async function deleteListing(scope: MarketplaceScope, id: string): Promise<boolean> {
  const existing = await pool.query(
    `SELECT seller_id::text FROM marketplace_listings WHERE id = $1 AND building_id = $2`,
    [id, scope.buildingId]
  )
  if (!existing.rowCount) return false

  const sellerId = existing.rows[0].seller_id as string
  if (sellerId !== scope.userId && scope.role !== 'building') return false

  const { rowCount } = await pool.query(
    `DELETE FROM marketplace_listings WHERE id = $1 AND building_id = $2`,
    [id, scope.buildingId]
  )
  return (rowCount ?? 0) > 0
}

export function toMarketplaceScope(auth: {
  role: string
  userId: string
  buildingId: string | null
}): MarketplaceScope | null {
  if (!auth.buildingId) return null
  if (auth.role !== 'building' && auth.role !== 'resident' && auth.role !== 'reception') {
    return null
  }
  return {
    role: auth.role,
    buildingId: auth.buildingId,
    userId: auth.userId,
  }
}
