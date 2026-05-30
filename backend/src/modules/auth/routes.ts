import { Router } from 'express'
import { authenticate } from '../../middleware/auth.js'
import { getUserById, login } from '../../services/authService.js'
import type { UserRole } from '../../types/auth.js'

const router = Router()

router.post('/login', async (req, res, next) => {
  try {
    const { email, password, role } = req.body as {
      email?: string
      password?: string
      role?: UserRole
    }
    if (!email || !password || !role) {
      res.status(400).json({ error: 'email, password y role son requeridos' })
      return
    }
    if (!['platform', 'building', 'resident', 'reception'].includes(role)) {
      res.status(400).json({ error: 'Rol inválido' })
      return
    }
    const result = await login(email, password, role)
    res.json(result)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error de autenticación'
    res.status(401).json({ error: message })
  }
})

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const user = await getUserById(req.auth!.userId)
    if (!user) {
      res.status(401).json({ error: 'Usuario no encontrado' })
      return
    }
    res.json({ user })
  } catch (err) {
    next(err)
  }
})

export default router
