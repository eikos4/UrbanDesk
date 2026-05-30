import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import {
  addToBlacklist,
  createAssignment,
  createSession,
  createSpot,
  createVehicle,
  createVehicleForResident,
  createZone,
  deleteAssignment,
  deleteVehicle,
  getParkingDesk,
  getParkingMy,
  listAssignments,
  listBlacklist,
  listSessions,
  listSpots,
  listVehicles,
  listZones,
  removeFromBlacklist,
  toParkingScope,
  updateSession,
  updateSpot,
} from '../../services/parkingService.js'
import type {
  CreateAssignmentInput,
  CreateBlacklistInput,
  CreateSessionInput,
  CreateSpotInput,
  CreateVehicleInput,
  CreateZoneInput,
  UpdateSessionInput,
  UpdateSpotInput,
} from '../../types/parking.js'

const router = Router()

router.use(authenticate, requireRoles('building', 'reception', 'resident'), requireBuilding)

function scopeFromReq(req: import('express').Request) {
  const scope = toParkingScope({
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
    res.json(await getParkingDesk(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.get('/my', async (req, res, next) => {
  try {
    res.json(await getParkingMy(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.get('/zones', async (req, res, next) => {
  try {
    res.json(await listZones(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.post('/zones', requireRoles('building'), async (req, res, next) => {
  try {
    const body = req.body as CreateZoneInput
    if (!body.name) {
      res.status(400).json({ error: 'name es requerido' })
      return
    }
    res.status(201).json(await createZone(scopeFromReq(req), body))
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.get('/spots', async (req, res, next) => {
  try {
    const spotType = typeof req.query.spotType === 'string' ? req.query.spotType : undefined
    const zoneId = typeof req.query.zoneId === 'string' ? req.query.zoneId : undefined
    res.json(await listSpots(scopeFromReq(req), { spotType, zoneId }))
  } catch (err) {
    next(err)
  }
})

router.post('/spots', requireRoles('building'), async (req, res, next) => {
  try {
    const body = req.body as CreateSpotInput
    if (!body.code || !body.spotType) {
      res.status(400).json({ error: 'code y spotType son requeridos' })
      return
    }
    res.status(201).json(await createSpot(scopeFromReq(req), body))
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.patch('/spots/:id', requireRoles('building'), async (req, res, next) => {
  try {
    const spot = await updateSpot(scopeFromReq(req), String(req.params.id), req.body as UpdateSpotInput)
    if (!spot) {
      res.status(404).json({ error: 'Plaza no encontrada' })
      return
    }
    res.json(spot)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.get('/assignments', requireRoles('building'), async (req, res, next) => {
  try {
    res.json(await listAssignments(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.post('/assignments', requireRoles('building'), async (req, res, next) => {
  try {
    const body = req.body as CreateAssignmentInput
    if (!body.spotId || !body.unitId) {
      res.status(400).json({ error: 'spotId y unitId son requeridos' })
      return
    }
    res.status(201).json(await createAssignment(scopeFromReq(req), body))
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.delete('/assignments/:id', requireRoles('building'), async (req, res, next) => {
  try {
    const ok = await deleteAssignment(scopeFromReq(req), String(req.params.id))
    if (!ok) {
      res.status(404).json({ error: 'Asignación no encontrada' })
      return
    }
    res.status(204).end()
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.get('/vehicles', async (req, res, next) => {
  try {
    const residentId = typeof req.query.residentId === 'string' ? req.query.residentId : undefined
    res.json(await listVehicles(scopeFromReq(req), residentId))
  } catch (err) {
    next(err)
  }
})

router.post('/vehicles', async (req, res, next) => {
  try {
    const body = req.body as CreateVehicleInput & { residentId?: string }
    if (!body.plate) {
      res.status(400).json({ error: 'plate es requerido' })
      return
    }
    const scope = scopeFromReq(req)
    if (scope.role === 'resident') {
      res.status(201).json(await createVehicle(scope, body))
    } else if (body.residentId) {
      res.status(201).json(await createVehicleForResident(scope, body.residentId, body))
    } else {
      res.status(400).json({ error: 'residentId requerido para registro por staff' })
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.delete('/vehicles/:id', async (req, res, next) => {
  try {
    const ok = await deleteVehicle(scopeFromReq(req), String(req.params.id))
    if (!ok) {
      res.status(404).json({ error: 'Vehículo no encontrado' })
      return
    }
    res.status(204).end()
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.get('/sessions', async (req, res, next) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined
    const limit = req.query.limit ? Number(req.query.limit) : undefined
    res.json(await listSessions(scopeFromReq(req), { status, limit }))
  } catch (err) {
    next(err)
  }
})

router.post('/sessions', requireRoles('building', 'reception'), async (req, res, next) => {
  try {
    const body = req.body as CreateSessionInput
    if (!body.plate) {
      res.status(400).json({ error: 'plate es requerido' })
      return
    }
    res.status(201).json(await createSession(scopeFromReq(req), body))
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.patch('/sessions/:id', requireRoles('building', 'reception'), async (req, res, next) => {
  try {
    const session = await updateSession(scopeFromReq(req), String(req.params.id), req.body as UpdateSessionInput)
    if (!session) {
      res.status(404).json({ error: 'Sesión no encontrada' })
      return
    }
    res.json(session)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.get('/blacklist', requireRoles('building'), async (req, res, next) => {
  try {
    res.json(await listBlacklist(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.post('/blacklist', requireRoles('building'), async (req, res, next) => {
  try {
    const body = req.body as CreateBlacklistInput
    if (!body.plate) {
      res.status(400).json({ error: 'plate es requerido' })
      return
    }
    res.status(201).json(await addToBlacklist(scopeFromReq(req), body))
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.delete('/blacklist/:id', requireRoles('building'), async (req, res, next) => {
  try {
    const ok = await removeFromBlacklist(scopeFromReq(req), String(req.params.id))
    if (!ok) {
      res.status(404).json({ error: 'Entrada no encontrada' })
      return
    }
    res.status(204).end()
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

export default router
