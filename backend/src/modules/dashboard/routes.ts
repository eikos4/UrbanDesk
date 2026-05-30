import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import { getBuildingDashboardStats, getBuildingModules } from '../../services/dashboardService.js'
import {
  getResidentHome,
  listResidentNotifications,
  markNotificationRead,
} from '../../services/residentHomeService.js'
import { toAuthScope } from '../../services/securityService.js'

const router = Router()

router.use(authenticate, requireRoles('building', 'resident'), requireBuilding)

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
    const stats = await getBuildingDashboardStats(req.auth!.buildingId!)
    res.json(stats)
  } catch (err) {
    next(err)
  }
})

router.get('/modules', async (req, res, next) => {
  try {
    const modules = await getBuildingModules(req.auth!.buildingId!)
    res.json(modules)
  } catch (err) {
    next(err)
  }
})

router.get('/home', requireRoles('resident'), async (req, res, next) => {
  try {
    res.json(await getResidentHome(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.get('/notifications', requireRoles('resident'), async (req, res, next) => {
  try {
    res.json(await listResidentNotifications(scopeFromReq(req), 20))
  } catch (err) {
    next(err)
  }
})

router.patch('/notifications/:id/read', requireRoles('resident'), async (req, res, next) => {
  try {
    const ok = await markNotificationRead(scopeFromReq(req), String(req.params.id))
    if (!ok) {
      res.status(404).json({ error: 'Notificación no encontrada' })
      return
    }
    res.json({ ok: true })
  } catch (err) {
    next(err)
  }
})

export default router
