import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import {
  createDevice,
  createScene,
  deleteDevice,
  deleteScene,
  getAutomationStats,
  listDevices,
  listScenes,
  runScene,
  toAutomationScope,
  updateDevice,
  updateScene,
} from '../../services/automationService.js'
import type { CreateDeviceInput, CreateSceneInput, UpdateDeviceInput, UpdateSceneInput } from '../../types/automation.js'

const router = Router()

router.use(authenticate, requireRoles('building', 'resident'), requireBuilding)

function scopeFromReq(req: import('express').Request) {
  const scope = toAutomationScope({
    role: req.auth!.role,
    userId: req.auth!.userId,
    buildingId: req.auth!.buildingId,
    unitId: req.auth!.unitId,
  })
  if (!scope) throw new Error('Contexto inválido')
  return scope
}

router.get('/stats', async (req, res, next) => {
  try {
    res.json(await getAutomationStats(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.get('/devices', async (req, res, next) => {
  try {
    const mine = req.query.mine === 'true'
    const common = req.query.common === 'true'
    res.json(await listDevices(scopeFromReq(req), { mine, commonOnly: common }))
  } catch (err) {
    next(err)
  }
})

router.post('/devices', async (req, res, next) => {
  try {
    const body = req.body as CreateDeviceInput
    if (!body.name || !body.deviceType || !body.protocol) {
      res.status(400).json({ error: 'name, deviceType y protocol son requeridos' })
      return
    }
    const device = await createDevice(scopeFromReq(req), body)
    res.status(201).json(device)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al crear dispositivo'
    res.status(400).json({ error: message })
  }
})

router.patch('/devices/:id', async (req, res, next) => {
  try {
    const device = await updateDevice(scopeFromReq(req), req.params.id, req.body as UpdateDeviceInput)
    if (!device) {
      res.status(404).json({ error: 'Dispositivo no encontrado' })
      return
    }
    res.json(device)
  } catch (err) {
    next(err)
  }
})

router.delete('/devices/:id', async (req, res, next) => {
  try {
    const ok = await deleteDevice(scopeFromReq(req), req.params.id)
    if (!ok) {
      res.status(404).json({ error: 'Dispositivo no encontrado' })
      return
    }
    res.status(204).send()
  } catch (err) {
    next(err)
  }
})

router.get('/scenes', async (req, res, next) => {
  try {
    res.json(await listScenes(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.post('/scenes', async (req, res, next) => {
  try {
    const body = req.body as CreateSceneInput
    if (!body.name || !Array.isArray(body.actions)) {
      res.status(400).json({ error: 'name y actions son requeridos' })
      return
    }
    const scene = await createScene(scopeFromReq(req), body)
    res.status(201).json(scene)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al crear escena'
    res.status(400).json({ error: message })
  }
})

router.patch('/scenes/:id', async (req, res, next) => {
  try {
    const scene = await updateScene(scopeFromReq(req), req.params.id, req.body as UpdateSceneInput)
    if (!scene) {
      res.status(404).json({ error: 'Escena no encontrada' })
      return
    }
    res.json(scene)
  } catch (err) {
    next(err)
  }
})

router.post('/scenes/:id/run', async (req, res, next) => {
  try {
    const scene = await runScene(scopeFromReq(req), req.params.id)
    if (!scene) {
      res.status(404).json({ error: 'Escena no encontrada' })
      return
    }
    const devices = await listDevices(scopeFromReq(req))
    res.json({ scene, devices })
  } catch (err) {
    next(err)
  }
})

router.delete('/scenes/:id', async (req, res, next) => {
  try {
    const ok = await deleteScene(scopeFromReq(req), req.params.id)
    if (!ok) {
      res.status(404).json({ error: 'Escena no encontrada' })
      return
    }
    res.status(204).send()
  } catch (err) {
    next(err)
  }
})

export default router
