import { Router } from 'express'
import { authenticate, requireRoles } from '../../middleware/auth.js'
import { getBuildingModules } from '../../services/dashboardService.js'

const router = Router()

router.use(authenticate)

router.get('/', async (req, res, next) => {
  try {
    if (req.auth!.role === 'platform') {
      res.json([
        { id: 'residents', name: 'Residentes', description: 'Directorio y unidades.', status: 'active' },
        { id: 'administration', name: 'Administración', description: 'Gastos y reservas.', status: 'active' },
        { id: 'security', name: 'Seguridad', description: 'Acceso y alertas.', status: 'active' },
        { id: 'marketplace', name: 'Marketplace', description: 'Comercio vecinal.', status: 'beta' },
        { id: 'automation', name: 'Automatización', description: 'IoT.', status: 'beta' },
        { id: 'community', name: 'Comunidad', description: 'Avisos.', status: 'active' },
      ])
      return
    }
    const buildingId = req.auth!.buildingId
    if (!buildingId) {
      res.status(403).json({ error: 'Sin edificio asignado' })
      return
    }
    res.json(await getBuildingModules(buildingId))
  } catch (err) {
    next(err)
  }
})

export default router
