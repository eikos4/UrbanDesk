import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import {
  createExpensePeriod,
  createReservation,
  deleteDocument,
  getAdministrationStats,
  listAmenities,
  listExpenseCharges,
  listExpensePeriods,
  listReservations,
  markChargePaid,
  updateReservation,
} from '../../services/administrationService.js'
import {
  createDocumentWithOptions,
  getSignatureByToken,
  listDocumentSignatures,
  listDocumentsForAdmin,
} from '../../services/documentSignatureService.js'
import type { DocumentSignatureKind } from '../../types/documentSignatures.js'
import type {
  CreateDocumentInput,
  CreateExpensePeriodInput,
  CreateReservationInput,
  UpdateReservationInput,
} from '../../types/administration.js'

const router = Router()

router.use(authenticate, requireRoles('building'), requireBuilding)

router.get('/stats', async (req, res, next) => {
  try {
    res.json(await getAdministrationStats(req.auth!.buildingId!))
  } catch (err) {
    next(err)
  }
})

router.get('/expenses', async (req, res, next) => {
  try {
    res.json(await listExpensePeriods(req.auth!.buildingId!))
  } catch (err) {
    next(err)
  }
})

router.post('/expenses', async (req, res, next) => {
  try {
    const body = req.body as CreateExpensePeriodInput
    if (!body.label || !body.periodMonth || !body.dueDate || body.amountPerUnit == null) {
      res.status(400).json({ error: 'label, periodMonth, dueDate y amountPerUnit son requeridos' })
      return
    }
    const period = await createExpensePeriod(req.auth!.buildingId!, body)
    res.status(201).json(period)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al crear período'
    res.status(400).json({ error: message })
  }
})

router.get('/expenses/:periodId/charges', async (req, res, next) => {
  try {
    res.json(await listExpenseCharges(req.auth!.buildingId!, req.params.periodId))
  } catch (err) {
    next(err)
  }
})

router.patch('/charges/:id/pay', async (req, res, next) => {
  try {
    const charge = await markChargePaid(req.auth!.buildingId!, req.params.id, {
      userId: req.auth!.userId,
      name: req.auth!.name,
    })
    if (!charge) {
      res.status(404).json({ error: 'Cargo no encontrado' })
      return
    }
    res.json(charge)
  } catch (err) {
    next(err)
  }
})

router.get('/amenities', async (req, res, next) => {
  try {
    res.json(await listAmenities(req.auth!.buildingId!))
  } catch (err) {
    next(err)
  }
})

router.get('/reservations', async (req, res, next) => {
  try {
    res.json(await listReservations(req.auth!.buildingId!))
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
    const reservation = await createReservation(req.auth!.buildingId!, body)
    res.status(201).json(reservation)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al reservar'
    res.status(400).json({ error: message })
  }
})

router.patch('/reservations/:id', async (req, res, next) => {
  try {
    const reservation = await updateReservation(
      req.auth!.buildingId!,
      req.params.id,
      req.body as UpdateReservationInput
    )
    if (!reservation) {
      res.status(404).json({ error: 'Reserva no encontrada' })
      return
    }
    res.json(reservation)
  } catch (err) {
    next(err)
  }
})

router.get('/documents', async (req, res, next) => {
  try {
    res.json(await listDocumentsForAdmin(req.auth!.buildingId!))
  } catch (err) {
    next(err)
  }
})

router.get('/documents/signatures/verify/:token', async (req, res, next) => {
  try {
    const sig = await getSignatureByToken(req.auth!.buildingId!, String(req.params.token))
    if (!sig) {
      res.status(404).json({ error: 'Token no encontrado' })
      return
    }
    res.json(sig)
  } catch (err) {
    next(err)
  }
})

router.get('/documents/:id/signatures', async (req, res, next) => {
  try {
    res.json(await listDocumentSignatures(req.auth!.buildingId!, String(req.params.id)))
  } catch (err) {
    next(err)
  }
})

router.post('/documents', async (req, res, next) => {
  try {
    const body = req.body as CreateDocumentInput & {
      requiresSignature?: boolean
      signatureKind?: DocumentSignatureKind
      bodyText?: string
      description?: string
    }
    if (!body.title || !body.category) {
      res.status(400).json({ error: 'title y category son requeridos' })
      return
    }
    const doc = await createDocumentWithOptions(req.auth!.buildingId!, body)
    res.status(201).json(doc)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.delete('/documents/:id', async (req, res, next) => {
  try {
    const ok = await deleteDocument(req.auth!.buildingId!, req.params.id)
    if (!ok) {
      res.status(404).json({ error: 'Documento no encontrado' })
      return
    }
    res.status(204).send()
  } catch (err) {
    next(err)
  }
})

export default router
