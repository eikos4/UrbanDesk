import { Router } from 'express'
import { authenticate, requireRoles } from '../../middleware/auth.js'
import {
  createPlatformBuilding,
  createPlatformUser,
  deletePlatformBuilding,
  getPlatformActivity,
  getPlatformBuildingById,
  getPlatformBuildingMetrics,
  getPlatformBuildings,
  getPlatformPlans,
  getPlatformStats,
  getPlatformUsers,
  updatePlatformBuilding,
  updatePlatformUser,
} from '../../services/platformService.js'
import {
  getPlatformMarketplaceStats,
  listPlatformListings,
} from '../../services/platformMarketplaceService.js'
import type { BuildingInput, CreateBuildingInput, CreatePlatformUserInput } from '../../types/platform.js'

const router = Router()

router.use(authenticate, requireRoles('platform'))

router.get('/stats', async (_req, res, next) => {
  try {
    res.json(await getPlatformStats())
  } catch (err) {
    next(err)
  }
})

router.get('/plans', async (_req, res, next) => {
  try {
    res.json(await getPlatformPlans())
  } catch (err) {
    next(err)
  }
})

router.get('/buildings', async (_req, res, next) => {
  try {
    res.json(await getPlatformBuildings())
  } catch (err) {
    next(err)
  }
})

router.get('/buildings/:id', async (req, res, next) => {
  try {
    const building = await getPlatformBuildingById(req.params.id)
    if (!building) {
      res.status(404).json({ error: 'Edificio no encontrado' })
      return
    }
    res.json(building)
  } catch (err) {
    next(err)
  }
})

router.get('/buildings/:id/metrics', async (req, res, next) => {
  try {
    const metrics = await getPlatformBuildingMetrics(req.params.id)
    if (!metrics) {
      res.status(404).json({ error: 'Edificio no encontrado' })
      return
    }
    res.json(metrics)
  } catch (err) {
    next(err)
  }
})

router.post('/buildings', async (req, res, next) => {
  try {
    const body = req.body as CreateBuildingInput
    if (!body.name?.trim() || !body.city?.trim()) {
      res.status(400).json({ error: 'Nombre y ciudad son requeridos' })
      return
    }
    const building = await createPlatformBuilding({
      name: body.name.trim(),
      address: body.address?.trim() ?? '',
      city: body.city.trim(),
      units: Number(body.units) || 0,
      plan: body.plan ?? 'smart',
      status: body.status ?? 'trial',
      adminEmail: body.adminEmail?.trim() ?? '',
      modules: Array.isArray(body.modules) ? body.modules : [],
      adminName: body.adminName?.trim(),
      adminPassword: body.adminPassword,
    })
    res.status(201).json(building)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al crear edificio'
    res.status(400).json({ error: message })
  }
})

router.patch('/buildings/:id', async (req, res, next) => {
  try {
    const body = req.body as BuildingInput
    const building = await updatePlatformBuilding(req.params.id, {
      name: body.name?.trim() ?? '',
      address: body.address?.trim() ?? '',
      city: body.city?.trim() ?? '',
      units: Number(body.units) || 0,
      plan: body.plan ?? 'smart',
      status: body.status ?? 'active',
      adminEmail: body.adminEmail?.trim() ?? '',
      modules: Array.isArray(body.modules) ? body.modules : [],
    })
    if (!building) {
      res.status(404).json({ error: 'Edificio no encontrado' })
      return
    }
    res.json(building)
  } catch (err) {
    next(err)
  }
})

router.delete('/buildings/:id', async (req, res, next) => {
  try {
    const ok = await deletePlatformBuilding(req.params.id)
    if (!ok) {
      res.status(404).json({ error: 'Edificio no encontrado' })
      return
    }
    res.status(204).send()
  } catch (err) {
    next(err)
  }
})

router.get('/users', async (_req, res, next) => {
  try {
    res.json(await getPlatformUsers())
  } catch (err) {
    next(err)
  }
})

router.post('/users', async (req, res, next) => {
  try {
    const body = req.body as CreatePlatformUserInput
    if (!body.email || !body.name || !body.password || !body.buildingId) {
      res.status(400).json({ error: 'email, name, password y buildingId son requeridos' })
      return
    }
    const user = await createPlatformUser({
      email: body.email,
      name: body.name,
      password: body.password,
      role: 'building',
      buildingId: body.buildingId,
    })
    res.status(201).json(user)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al crear usuario'
    res.status(400).json({ error: message })
  }
})

router.patch('/users/:id', async (req, res, next) => {
  try {
    const { active, password, name } = req.body as {
      active?: boolean
      password?: string
      name?: string
    }
    const user = await updatePlatformUser(req.params.id, { active, password, name })
    if (!user) {
      res.status(404).json({ error: 'Usuario no encontrado' })
      return
    }
    res.json(user)
  } catch (err) {
    next(err)
  }
})

router.get('/activity', async (_req, res, next) => {
  try {
    res.json(await getPlatformActivity())
  } catch (err) {
    next(err)
  }
})

router.get('/marketplace/stats', async (_req, res, next) => {
  try {
    res.json(await getPlatformMarketplaceStats())
  } catch (err) {
    next(err)
  }
})

router.get('/marketplace/listings', async (req, res, next) => {
  try {
    const buildingId =
      typeof req.query.buildingId === 'string' ? req.query.buildingId : undefined
    const category = typeof req.query.category === 'string' ? req.query.category : undefined
    const search = typeof req.query.search === 'string' ? req.query.search : undefined
    const status = typeof req.query.status === 'string' ? req.query.status : undefined
    const limit = req.query.limit ? Number(req.query.limit) : 100
    res.json(
      await listPlatformListings({ buildingId, category, search, status, limit })
    )
  } catch (err) {
    next(err)
  }
})

export default router
