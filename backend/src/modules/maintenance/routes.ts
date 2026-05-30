import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import {
  addTicketAttachment,
  addTicketComment,
  createTicket,
  deleteTicketAttachment,
  getMaintenanceStats,
  getSlaConfig,
  getTicket,
  listTicketAttachments,
  listTicketEvents,
  listTickets,
  toMaintenanceScope,
  updateSlaConfig,
  updateTicket,
} from '../../services/maintenanceService.js'
import type {
  AddTicketCommentInput,
  CreateAttachmentInput,
  CreateTicketInput,
  UpdateSlaConfigInput,
  UpdateTicketInput,
} from '../../types/maintenance.js'

const router = Router()

router.use(authenticate, requireRoles('building', 'reception', 'resident'), requireBuilding)

function scopeFromReq(req: import('express').Request) {
  const scope = toMaintenanceScope({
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
    res.json(await getMaintenanceStats(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.get('/tickets', async (req, res, next) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined
    const category = typeof req.query.category === 'string' ? req.query.category : undefined
    const vendorId = typeof req.query.vendorId === 'string' ? req.query.vendorId : undefined
    res.json(await listTickets(scopeFromReq(req), { status, category, vendorId }))
  } catch (err) {
    next(err)
  }
})

router.get('/tickets/:id', async (req, res, next) => {
  try {
    const ticket = await getTicket(scopeFromReq(req), String(req.params.id))
    if (!ticket) {
      res.status(404).json({ error: 'Ticket no encontrado' })
      return
    }
    res.json(ticket)
  } catch (err) {
    next(err)
  }
})

router.get('/tickets/:id/events', async (req, res, next) => {
  try {
    res.json(await listTicketEvents(scopeFromReq(req), String(req.params.id)))
  } catch (err) {
    next(err)
  }
})

router.post('/tickets', async (req, res, next) => {
  try {
    const body = req.body as CreateTicketInput
    if (!body.title) {
      res.status(400).json({ error: 'title es requerido' })
      return
    }
    res.status(201).json(await createTicket(scopeFromReq(req), body))
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.patch('/tickets/:id', async (req, res, next) => {
  try {
    const ticket = await updateTicket(scopeFromReq(req), String(req.params.id), req.body as UpdateTicketInput)
    if (!ticket) {
      res.status(404).json({ error: 'Ticket no encontrado' })
      return
    }
    res.json(ticket)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.get('/sla', async (req, res, next) => {
  try {
    res.json(await getSlaConfig(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.patch('/sla', requireRoles('building'), async (req, res, next) => {
  try {
    res.json(await updateSlaConfig(scopeFromReq(req), req.body as UpdateSlaConfigInput))
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.get('/tickets/:id/attachments', async (req, res, next) => {
  try {
    const include = req.query.includeContent === 'true'
    res.json(await listTicketAttachments(scopeFromReq(req), String(req.params.id), include))
  } catch (err) {
    next(err)
  }
})

router.post('/tickets/:id/attachments', async (req, res, next) => {
  try {
    const body = req.body as CreateAttachmentInput
    if (!body.fileName || !body.mimeType || !body.contentBase64) {
      res.status(400).json({ error: 'fileName, mimeType y contentBase64 son requeridos' })
      return
    }
    const att = await addTicketAttachment(scopeFromReq(req), String(req.params.id), body)
    res.status(201).json(att)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.delete('/attachments/:attachmentId', async (req, res, next) => {
  try {
    const ok = await deleteTicketAttachment(scopeFromReq(req), String(req.params.attachmentId))
    if (!ok) {
      res.status(404).json({ error: 'Adjunto no encontrado' })
      return
    }
    res.status(204).end()
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.post('/tickets/:id/comments', async (req, res, next) => {
  try {
    const body = req.body as AddTicketCommentInput
    if (!body.message) {
      res.status(400).json({ error: 'message es requerido' })
      return
    }
    const event = await addTicketComment(scopeFromReq(req), String(req.params.id), body)
    if (!event) {
      res.status(404).json({ error: 'Ticket no encontrado' })
      return
    }
    res.status(201).json(event)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

export default router
