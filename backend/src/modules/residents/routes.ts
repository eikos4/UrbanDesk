import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import {
  createResident,
  createUnit,
  deleteResident,
  deleteUnit,
  getResidentById,
  getResidentsStats,
  listResidents,
  listUnits,
  updateResident,
} from '../../services/residentsService.js'
import type { CreateResidentInput, CreateUnitInput, UpdateResidentInput } from '../../types/residents.js'

const router = Router()

router.use(authenticate, requireBuilding)

router.get('/stats', requireRoles('building'), async (req, res, next) => {
  try {
    res.json(await getResidentsStats(req.auth!.buildingId!))
  } catch (err) {
    next(err)
  }
})

router.get('/', requireRoles('building', 'reception'), async (req, res, next) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined
    res.json(await listResidents(req.auth!.buildingId!, search))
  } catch (err) {
    next(err)
  }
})

router.get('/:id', requireRoles('building', 'reception'), async (req, res, next) => {
  try {
    const resident = await getResidentById(req.auth!.buildingId!, String(req.params.id))
    if (!resident) {
      res.status(404).json({ error: 'Residente no encontrado' })
      return
    }
    res.json(resident)
  } catch (err) {
    next(err)
  }
})

router.post('/', requireRoles('building'), async (req, res, next) => {
  try {
    const body = req.body as CreateResidentInput
    if (!body.email || !body.name) {
      res.status(400).json({ error: 'email y name son requeridos' })
      return
    }
    const resident = await createResident(req.auth!.buildingId!, body)
    res.status(201).json(resident)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al crear'
    res.status(400).json({ error: message })
  }
})

router.patch('/:id', requireRoles('building'), async (req, res, next) => {
  try {
    const resident = await updateResident(
      req.auth!.buildingId!,
      String(req.params.id),
      req.body as UpdateResidentInput
    )
    if (!resident) {
      res.status(404).json({ error: 'Residente no encontrado' })
      return
    }
    res.json(resident)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al actualizar'
    res.status(400).json({ error: message })
  }
})

router.delete('/:id', requireRoles('building'), async (req, res, next) => {
  try {
    const ok = await deleteResident(req.auth!.buildingId!, String(req.params.id))
    if (!ok) {
      res.status(404).json({ error: 'Residente no encontrado' })
      return
    }
    res.status(204).send()
  } catch (err) {
    next(err)
  }
})

export default router
