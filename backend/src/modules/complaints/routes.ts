import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import {
  addTicketAttachment,
  addTicketComment,
  createComplaint,
  deleteTicketAttachment,
  getComplaint,
  getComplaintStats,
  listComplaints,
  listTicketAttachments,
  listTicketEvents,
  toMaintenanceScope,
  updateComplaint,
} from '../../services/complaintsService.js'
import type { CreateComplaintInput, UpdateComplaintInput } from '../../types/complaints.js'
import type { AddTicketCommentInput, CreateAttachmentInput } from '../../types/maintenance.js'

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
    res.json(await getComplaintStats(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.get('/', async (req, res, next) => {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined
    const kind = typeof req.query.kind === 'string' ? req.query.kind : undefined
    res.json(await listComplaints(scopeFromReq(req), { status, kind }))
  } catch (err) {
    next(err)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const body = req.body as CreateComplaintInput
    if (!body.title || !body.complaintCategory) {
      res.status(400).json({ error: 'title y complaintCategory son requeridos' })
      return
    }
    res.status(201).json(await createComplaint(scopeFromReq(req), body))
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

router.get('/:id/events', async (req, res, next) => {
  try {
    res.json(await listTicketEvents(scopeFromReq(req), String(req.params.id)))
  } catch (err) {
    next(err)
  }
})

router.get('/:id/attachments', async (req, res, next) => {
  try {
    const include = req.query.includeContent === 'true'
    res.json(await listTicketAttachments(scopeFromReq(req), String(req.params.id), include))
  } catch (err) {
    next(err)
  }
})

router.post('/:id/attachments', async (req, res, next) => {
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

router.post('/:id/comments', async (req, res, next) => {
  try {
    const body = req.body as AddTicketCommentInput
    if (!body.message) {
      res.status(400).json({ error: 'message es requerido' })
      return
    }
    const event = await addTicketComment(scopeFromReq(req), String(req.params.id), body)
    if (!event) {
      res.status(404).json({ error: 'Reclamo no encontrado' })
      return
    }
    res.status(201).json(event)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const c = await getComplaint(scopeFromReq(req), String(req.params.id))
    if (!c) {
      res.status(404).json({ error: 'Reclamo no encontrado' })
      return
    }
    res.json(c)
  } catch (err) {
    next(err)
  }
})

router.patch('/:id', async (req, res, next) => {
  try {
    const c = await updateComplaint(scopeFromReq(req), String(req.params.id), req.body as UpdateComplaintInput)
    if (!c) {
      res.status(404).json({ error: 'Reclamo no encontrado' })
      return
    }
    res.json(c)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error'
    res.status(400).json({ error: message })
  }
})

export default router
