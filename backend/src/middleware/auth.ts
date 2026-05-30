import type { NextFunction, Request, Response } from 'express'
import { verifyToken } from '../services/authService.js'
import type { UserRole } from '../types/auth.js'

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Token requerido' })
    return
  }
  try {
    const token = header.slice(7)
    req.auth = verifyToken(token)
    next()
  } catch {
    res.status(401).json({ error: 'Token inválido o expirado' })
  }
}

export function requireRoles(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.auth) {
      res.status(401).json({ error: 'No autenticado' })
      return
    }
    if (!roles.includes(req.auth.role)) {
      res.status(403).json({ error: 'No tienes permiso para este recurso' })
      return
    }
    next()
  }
}

/** Exige building_id en el token (admin edificio o residente) */
export function requireBuilding(req: Request, res: Response, next: NextFunction): void {
  if (!req.auth?.buildingId) {
    res.status(403).json({ error: 'Contexto de edificio requerido' })
    return
  }
  next()
}
