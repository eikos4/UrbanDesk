import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import {
  getModuleCatalog,
  getSettingsProfile,
  updateBuildingSettings,
  updatePassword,
  updatePreferences,
  updateProfile,
} from '../../services/settingsService.js'
import type {
  UpdateBuildingSettingsInput,
  UpdatePasswordInput,
  UpdatePreferencesInput,
  UpdateProfileInput,
} from '../../types/settings.js'

const router = Router()

router.use(authenticate)

router.get('/', async (req, res, next) => {
  try {
    const profile = await getSettingsProfile(req.auth!.userId)
    if (!profile) {
      res.status(404).json({ error: 'Usuario no encontrado' })
      return
    }
    res.json({
      profile,
      moduleCatalog: getModuleCatalog(),
    })
  } catch (err) {
    next(err)
  }
})

router.patch('/profile', async (req, res, next) => {
  try {
    const profile = await updateProfile(req.auth!.userId, req.body as UpdateProfileInput)
    if (!profile) {
      res.status(404).json({ error: 'Usuario no encontrado' })
      return
    }
    res.json({ profile })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al actualizar perfil'
    res.status(400).json({ error: message })
  }
})

router.patch('/preferences', async (req, res, next) => {
  try {
    const preferences = await updatePreferences(req.auth!.userId, req.body as UpdatePreferencesInput)
    res.json({ preferences })
  } catch (err) {
    next(err)
  }
})

router.patch('/password', async (req, res, next) => {
  try {
    const body = req.body as UpdatePasswordInput
    if (!body.currentPassword || !body.newPassword) {
      res.status(400).json({ error: 'currentPassword y newPassword son requeridos' })
      return
    }
    await updatePassword(req.auth!.userId, body)
    res.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al cambiar contraseña'
    res.status(400).json({ error: message })
  }
})

router.patch(
  '/building',
  requireRoles('building'),
  requireBuilding,
  async (req, res, next) => {
    try {
      const building = await updateBuildingSettings(
        req.auth!.userId,
        req.auth!.buildingId!,
        req.body as UpdateBuildingSettingsInput
      )
      if (!building) {
        res.status(404).json({ error: 'Edificio no encontrado' })
        return
      }
      res.json({ building })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error al actualizar edificio'
      res.status(400).json({ error: message })
    }
  }
)

export default router
