import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import { getBuildingReport } from '../../services/buildingReportService.js'
import { toAuthScope } from '../../services/securityService.js'

const router = Router()

router.use(authenticate, requireRoles('building'), requireBuilding)

router.get('/building-summary', async (req, res, next) => {
  try {
    const scope = toAuthScope({
      role: req.auth!.role,
      userId: req.auth!.userId,
      buildingId: req.auth!.buildingId,
      unitId: req.auth!.unitId,
      name: req.auth!.name,
    })
    if (!scope) {
      res.status(403).json({ error: 'Contexto inválido' })
      return
    }
    res.json(await getBuildingReport(scope))
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

export default router
