import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import {
  createListing,
  deleteListing,
  getListingById,
  getMarketplaceStats,
  listListings,
  toMarketplaceScope,
  updateListing,
} from '../../services/marketplaceService.js'
import { LISTING_CATEGORIES } from '../../types/marketplace.js'
import type { CreateListingInput, UpdateListingInput } from '../../types/marketplace.js'

const router = Router()

router.use(authenticate, requireRoles('building', 'resident', 'reception'), requireBuilding)

function scopeFromReq(req: import('express').Request) {
  const scope = toMarketplaceScope({
    role: req.auth!.role,
    userId: req.auth!.userId,
    buildingId: req.auth!.buildingId,
  })
  if (!scope) throw new Error('Contexto inválido')
  return scope
}

router.get('/stats', async (req, res, next) => {
  try {
    res.json(await getMarketplaceStats(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.get('/categories', (_req, res) => {
  res.json(LISTING_CATEGORIES)
})

router.get('/listings', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined
    const search = typeof req.query.search === 'string' ? req.query.search : undefined
    const mine = req.query.mine === 'true'
    const allStatuses = req.query.all === 'true'
    const moderation = req.query.moderation === 'true'
    const status = typeof req.query.status === 'string' ? req.query.status : undefined
    res.json(
      await listListings(scopeFromReq(req), {
        category,
        search,
        mine,
        allStatuses,
        moderation,
        status,
      })
    )
  } catch (err) {
    next(err)
  }
})

router.post('/listings', async (req, res, next) => {
  try {
    const body = req.body as CreateListingInput
    if (!body.title || body.price == null || !body.category) {
      res.status(400).json({ error: 'title, price y category son requeridos' })
      return
    }
    const listing = await createListing(scopeFromReq(req), body)
    res.status(201).json(listing)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al publicar'
    res.status(400).json({ error: message })
  }
})

router.get('/listings/:id', async (req, res, next) => {
  try {
    const listing = await getListingById(scopeFromReq(req), String(req.params.id))
    if (!listing) {
      res.status(404).json({ error: 'Publicación no encontrada' })
      return
    }
    res.json(listing)
  } catch (err) {
    next(err)
  }
})

router.patch('/listings/:id', async (req, res, next) => {
  try {
    const listing = await updateListing(
      scopeFromReq(req),
      String(req.params.id),
      req.body as UpdateListingInput
    )
    if (!listing) {
      res.status(404).json({ error: 'Publicación no encontrada' })
      return
    }
    res.json(listing)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al actualizar'
    res.status(400).json({ error: message })
  }
})

router.delete('/listings/:id', async (req, res, next) => {
  try {
    const ok = await deleteListing(scopeFromReq(req), String(req.params.id))
    if (!ok) {
      res.status(404).json({ error: 'Publicación no encontrada' })
      return
    }
    res.status(204).send()
  } catch (err) {
    next(err)
  }
})

export default router
