import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import {
  createParcel,
  getReceptionDesk,
  listParcels,
  notifyParcelResident,
  toReceptionScope,
  updateParcel,
} from '../../services/receptionService.js'
import type { CreateParcelInput, UpdateParcelInput } from '../../types/reception.js'

const router = Router()

router.use(authenticate, requireRoles('building', 'reception', 'resident'), requireBuilding)

function scopeFromReq(req: import('express').Request) {
  const scope = toReceptionScope({
    role: req.auth!.role,
    userId: req.auth!.userId,
    buildingId: req.auth!.buildingId,
    unitId: req.auth!.unitId,
    name: req.auth!.name,
  })
  if (!scope) throw new Error('Contexto inválido')
  return scope
}

router.get('/desk', requireRoles('building', 'reception'), async (req, res, next) => {
  try {
    res.json(await getReceptionDesk(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.get('/parcels', async (req, res, next) => {
  try {
    const filter = req.query.active === 'true' ? 'active' : 'all'
    res.json(await listParcels(scopeFromReq(req), filter))
  } catch (err) {
    next(err)
  }
})

router.post('/parcels', requireRoles('building', 'reception'), async (req, res, next) => {
  try {
    const body = req.body as CreateParcelInput
    if (!body.residentId || !body.carrier?.trim() || !body.description?.trim()) {
      res.status(400).json({ error: 'residentId, carrier y description son requeridos' })
      return
    }
    const parcel = await createParcel(scopeFromReq(req), body)
    res.status(201).json(parcel)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al registrar encargo'
    res.status(400).json({ error: message })
  }
})

router.patch('/parcels/:id', requireRoles('building', 'reception'), async (req, res, next) => {
  try {
    const parcel = await updateParcel(scopeFromReq(req), String(req.params.id), req.body as UpdateParcelInput)
    if (!parcel) {
      res.status(404).json({ error: 'Encargo no encontrado' })
      return
    }
    res.json(parcel)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al actualizar'
    res.status(400).json({ error: message })
  }
})

router.post('/parcels/:id/notify', requireRoles('building', 'reception'), async (req, res, next) => {
  try {
    const parcel = await notifyParcelResident(scopeFromReq(req), String(req.params.id))
    if (!parcel) {
      res.status(404).json({ error: 'Encargo no encontrado' })
      return
    }
    res.json(parcel)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al notificar'
    res.status(400).json({ error: message })
  }
})

export default router
