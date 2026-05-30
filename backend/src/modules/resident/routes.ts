import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import {
  listDocumentsForResident,
  signDocument,
} from '../../services/documentSignatureService.js'
import {
  cancelMyReservation,
  createMyReservation,
  listBuildingAmenitiesForResident,
  listMyCharges,
  listMyReservations,
  payMyCharge,
} from '../../services/residentPortalService.js'
import type { SignDocumentInput } from '../../types/documentSignatures.js'
import { toAuthScope } from '../../services/securityService.js'
import type { CreateReservationInput } from '../../types/administration.js'

const router = Router()

router.use(authenticate, requireRoles('resident'), requireBuilding)

function scopeFromReq(req: import('express').Request) {
  const scope = toAuthScope({
    role: req.auth!.role,
    userId: req.auth!.userId,
    buildingId: req.auth!.buildingId,
    unitId: req.auth!.unitId,
    name: req.auth!.name,
  })
  if (!scope) throw new Error('Contexto inválido')
  return scope
}

router.get('/charges', async (req, res, next) => {
  try {
    res.json(await listMyCharges(scopeFromReq(req)))
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.patch('/charges/:id/pay', async (req, res, next) => {
  try {
    const charge = await payMyCharge(scopeFromReq(req), String(req.params.id))
    if (!charge) {
      res.status(404).json({ error: 'Cargo no encontrado' })
      return
    }
    res.json(charge)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al registrar pago'
    res.status(400).json({ error: message })
  }
})

router.get('/reservations', async (req, res, next) => {
  try {
    res.json(await listMyReservations(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.post('/reservations', async (req, res, next) => {
  try {
    const body = req.body as CreateReservationInput
    if (!body.amenityId || !body.startsAt || !body.endsAt) {
      res.status(400).json({ error: 'amenityId, startsAt y endsAt son requeridos' })
      return
    }
    const reservation = await createMyReservation(scopeFromReq(req), body)
    res.status(201).json(reservation)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al reservar'
    res.status(400).json({ error: message })
  }
})

router.patch('/reservations/:id/cancel', async (req, res, next) => {
  try {
    const reservation = await cancelMyReservation(scopeFromReq(req), String(req.params.id))
    if (!reservation) {
      res.status(404).json({ error: 'Reserva no encontrada' })
      return
    }
    res.json(reservation)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al cancelar'
    res.status(400).json({ error: message })
  }
})

router.get('/documents', async (req, res, next) => {
  try {
    res.json(await listDocumentsForResident(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.post('/documents/:id/sign', async (req, res, next) => {
  try {
    const body = req.body as SignDocumentInput
    const sig = await signDocument(scopeFromReq(req), String(req.params.id), body)
    res.status(201).json(sig)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al firmar'
    res.status(400).json({ error: message })
  }
})

router.get('/amenities', async (req, res, next) => {
  try {
    res.json(await listBuildingAmenitiesForResident(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

export default router
