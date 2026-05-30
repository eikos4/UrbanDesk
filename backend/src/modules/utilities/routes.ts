import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import {
  acknowledgeAlert,
  addReading,
  createMeter,
  getUtilitiesDashboard,
  listAlerts,
  listMeters,
  listReadings,
  toUtilitiesScope,
} from '../../services/utilitiesService.js'
import type { AddReadingInput, CreateMeterInput } from '../../types/utilities.js'

const router = Router()

router.use(authenticate, requireRoles('building', 'reception'), requireBuilding)

function scopeFromReq(req: import('express').Request) {
  const scope = toUtilitiesScope({
    role: req.auth!.role,
    userId: req.auth!.userId,
    buildingId: req.auth!.buildingId,
  })
  if (!scope) throw new Error('Contexto inválido')
  return scope
}

router.get('/dashboard', async (req, res, next) => {
  try {
    const days = Math.min(90, Math.max(7, Number(req.query.days) || 30))
    res.json(await getUtilitiesDashboard(scopeFromReq(req).buildingId, days))
  } catch (err) {
    next(err)
  }
})

router.get('/meters', async (req, res, next) => {
  try {
    res.json(await listMeters(scopeFromReq(req).buildingId))
  } catch (err) {
    next(err)
  }
})

router.post('/meters', requireRoles('building'), async (req, res, next) => {
  try {
    const body = req.body as CreateMeterInput
    if (!body.name || !body.meterType) {
      res.status(400).json({ error: 'name y meterType son requeridos' })
      return
    }
    res.status(201).json(await createMeter(scopeFromReq(req).buildingId, body))
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.get('/meters/:id/readings', async (req, res, next) => {
  try {
    const limit = Math.min(200, Number(req.query.limit) || 60)
    res.json(
      await listReadings(scopeFromReq(req).buildingId, String(req.params.id), limit)
    )
  } catch (err) {
    next(err)
  }
})

router.post('/meters/:id/readings', requireRoles('building'), async (req, res, next) => {
  try {
    const body = req.body as AddReadingInput
    if (body.value == null || Number.isNaN(Number(body.value))) {
      res.status(400).json({ error: 'value es requerido' })
      return
    }
    res.status(201).json(
      await addReading(scopeFromReq(req).buildingId, String(req.params.id), {
        ...body,
        value: Number(body.value),
      })
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.get('/alerts', async (req, res, next) => {
  try {
    res.json(await listAlerts(scopeFromReq(req).buildingId))
  } catch (err) {
    next(err)
  }
})

router.patch('/alerts/:id', requireRoles('building'), async (req, res, next) => {
  try {
    const status = (req.body as { status?: string }).status === 'resolved' ? 'resolved' : 'acknowledged'
    const alert = await acknowledgeAlert(
      scopeFromReq(req).buildingId,
      String(req.params.id),
      scopeFromReq(req).userId,
      status
    )
    if (!alert) {
      res.status(404).json({ error: 'Alerta no encontrada' })
      return
    }
    res.json(alert)
  } catch (err) {
    next(err)
  }
})

export default router
