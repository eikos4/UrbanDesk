import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import { createUnit, deleteUnit, listUnits } from '../../services/residentsService.js'
import type { CreateUnitInput } from '../../types/residents.js'

const router = Router()

router.use(authenticate, requireRoles('building'), requireBuilding)

router.get('/', async (req, res, next) => {
  try {
    res.json(await listUnits(req.auth!.buildingId!))
  } catch (err) {
    next(err)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const body = req.body as CreateUnitInput
    if (!body.number?.trim()) {
      res.status(400).json({ error: 'number es requerido' })
      return
    }
    const unit = await createUnit(req.auth!.buildingId!, body)
    res.status(201).json(unit)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al crear unidad'
    res.status(400).json({ error: message })
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    const ok = await deleteUnit(req.auth!.buildingId!, req.params.id)
    if (!ok) {
      res.status(404).json({ error: 'Unidad no encontrada' })
      return
    }
    res.status(204).send()
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al eliminar'
    res.status(400).json({ error: message })
  }
})

export default router
