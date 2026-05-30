import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import {
  createVendor,
  deleteVendor,
  getVendor,
  getVendorStats,
  listVendors,
  updateVendor,
} from '../../services/vendorsService.js'
import { toMaintenanceScope } from '../../services/maintenanceService.js'
import type { CreateVendorInput, UpdateVendorInput } from '../../types/maintenance.js'

const router = Router()

router.use(authenticate, requireRoles('building', 'reception', 'resident'), requireBuilding)

function scopeFromReq(req: import('express').Request) {
  const scope = toMaintenanceScope({
    role: req.auth!.role,
    userId: req.auth!.userId,
    buildingId: req.auth!.buildingId,
    unitId: req.auth!.unitId,
    name: req.auth!.name,
  })
  if (!scope) throw new Error('Contexto inválido')
  return scope
}

router.get('/stats', requireRoles('building'), async (req, res, next) => {
  try {
    res.json(await getVendorStats(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.get('/', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined
    const includeInactive = req.query.all === 'true'
    const showAll = req.auth!.role === 'building' && includeInactive
    res.json(await listVendors(scopeFromReq(req), { category, activeOnly: !showAll }))
  } catch (err) {
    next(err)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const vendor = await getVendor(scopeFromReq(req), String(req.params.id))
    if (!vendor) {
      res.status(404).json({ error: 'Proveedor no encontrado' })
      return
    }
    res.json(vendor)
  } catch (err) {
    next(err)
  }
})

router.post('/', requireRoles('building'), async (req, res, next) => {
  try {
    const body = req.body as CreateVendorInput
    if (!body.name || !body.category) {
      res.status(400).json({ error: 'name y category son requeridos' })
      return
    }
    res.status(201).json(await createVendor(scopeFromReq(req), body))
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.patch('/:id', requireRoles('building'), async (req, res, next) => {
  try {
    const vendor = await updateVendor(scopeFromReq(req), String(req.params.id), req.body as UpdateVendorInput)
    if (!vendor) {
      res.status(404).json({ error: 'Proveedor no encontrado' })
      return
    }
    res.json(vendor)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.delete('/:id', requireRoles('building'), async (req, res, next) => {
  try {
    const ok = await deleteVendor(scopeFromReq(req), String(req.params.id))
    if (!ok) {
      res.status(404).json({ error: 'Proveedor no encontrado' })
      return
    }
    res.status(204).end()
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

export default router
