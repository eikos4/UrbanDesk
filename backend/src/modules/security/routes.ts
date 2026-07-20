import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import {
  checkInVisitByQrToken,
  createAccessPass,
  createSecurityLog,
  createVisit,
  getSecurityStats,
  getPublicVisitPassByToken,
  getVisitByQrToken,
  listAccessPasses,
  listAuditTrail,
  listSecurityLogs,
  listVisits,
  toAuthScope,
  updateAccessPass,
  updateVisit,
} from '../../services/securityService.js'
import type {
  CreateAccessPassInput,
  CreateLogInput,
  CreateVisitInput,
  UpdateAccessPassInput,
  UpdateVisitInput,
} from '../../types/security.js'

const router = Router()

router.get('/visits/public-pass/:token', async (req, res, next) => {
  try {
    const visit = await getPublicVisitPassByToken(req.params.token)
    if (!visit) {
      res.status(404).json({ error: 'Pase no encontrado o enlace inválido' })
      return
    }
    res.json(visit)
  } catch (err) {
    next(err)
  }
})

router.use(authenticate, requireRoles('building', 'reception', 'resident'), requireBuilding)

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

router.get('/stats', async (req, res, next) => {
  try {
    res.json(await getSecurityStats(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.get('/visits', async (req, res, next) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined
    res.json(await listVisits(scopeFromReq(req), status))
  } catch (err) {
    next(err)
  }
})

router.post('/visits', async (req, res, next) => {
  try {
    const body = req.body as CreateVisitInput
    if (!body.visitorName || !body.expectedAt) {
      res.status(400).json({ error: 'visitorName y expectedAt son requeridos' })
      return
    }
    const visit = await createVisit(scopeFromReq(req), body)
    res.status(201).json(visit)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al registrar visita'
    res.status(400).json({ error: message })
  }
})

router.patch('/visits/:id', async (req, res, next) => {
  try {
    const visit = await updateVisit(scopeFromReq(req), req.params.id, req.body as UpdateVisitInput)
    if (!visit) {
      res.status(404).json({ error: 'Visita no encontrada' })
      return
    }
    res.json(visit)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al actualizar'
    res.status(400).json({ error: message })
  }
})

router.get('/visits/by-token/:token', async (req, res, next) => {
  try {
    const visit = await getVisitByQrToken(scopeFromReq(req), req.params.token)
    if (!visit) {
      res.status(404).json({ error: 'Visita no encontrada para este código' })
      return
    }
    res.json(visit)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al buscar'
    res.status(400).json({ error: message })
  }
})

router.post('/visits/by-token/:token/check-in', async (req, res, next) => {
  try {
    const visit = await checkInVisitByQrToken(scopeFromReq(req), req.params.token)
    if (!visit) {
      res.status(404).json({ error: 'Visita no encontrada para este código' })
      return
    }
    res.json(visit)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al registrar ingreso'
    res.status(400).json({ error: message })
  }
})

router.get('/audit', async (req, res, next) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 80
    res.json(await listAuditTrail(scopeFromReq(req), limit))
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al cargar auditoría'
    res.status(400).json({ error: message })
  }
})

router.get('/access', async (req, res, next) => {
  try {
    res.json(await listAccessPasses(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.post('/access', async (req, res, next) => {
  try {
    const body = req.body as CreateAccessPassInput
    if (!body.label || !body.code || !body.passType) {
      res.status(400).json({ error: 'label, code y passType son requeridos' })
      return
    }
    const pass = await createAccessPass(scopeFromReq(req), body)
    res.status(201).json(pass)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al crear pase'
    res.status(400).json({ error: message })
  }
})

router.patch('/access/:id', async (req, res, next) => {
  try {
    const pass = await updateAccessPass(scopeFromReq(req), req.params.id, req.body as UpdateAccessPassInput)
    if (!pass) {
      res.status(404).json({ error: 'Pase no encontrado' })
      return
    }
    res.json(pass)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al actualizar'
    res.status(400).json({ error: message })
  }
})

router.get('/logs', async (req, res, next) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 50
    res.json(await listSecurityLogs(scopeFromReq(req), limit))
  } catch (err) {
    next(err)
  }
})

router.post('/logs', async (req, res, next) => {
  try {
    const body = req.body as CreateLogInput
    if (!body.eventType || !body.message) {
      res.status(400).json({ error: 'eventType y message son requeridos' })
      return
    }
    const log = await createSecurityLog(scopeFromReq(req), body)
    res.status(201).json(log)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al registrar'
    res.status(400).json({ error: message })
  }
})

export default router
