import { Router } from 'express'
import { authenticate, requireBuilding, requireRoles } from '../../middleware/auth.js'
import {
  createAnnouncement,
  createMessage,
  createPoll,
  deleteAnnouncement,
  getCommunityStats,
  listAnnouncements,
  listMessages,
  listPolls,
  toCommunityScope,
  updateAnnouncement,
  votePoll,
} from '../../services/communityService.js'
import type {
  CreateAnnouncementInput,
  CreateMessageInput,
  CreatePollInput,
  UpdateAnnouncementInput,
  VotePollInput,
} from '../../types/community.js'

const router = Router()

router.use(authenticate, requireRoles('building', 'resident'), requireBuilding)

function scopeFromReq(req: import('express').Request) {
  const scope = toCommunityScope({
    role: req.auth!.role,
    userId: req.auth!.userId,
    buildingId: req.auth!.buildingId,
    name: req.auth!.name,
  })
  if (!scope) throw new Error('Contexto inválido')
  return scope
}

router.get('/stats', async (req, res, next) => {
  try {
    res.json(await getCommunityStats(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.get('/announcements', async (req, res, next) => {
  try {
    res.json(await listAnnouncements(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.post('/announcements', async (req, res, next) => {
  try {
    const body = req.body as CreateAnnouncementInput
    if (!body.title || !body.body) {
      res.status(400).json({ error: 'title y body son requeridos' })
      return
    }
    const ann = await createAnnouncement(scopeFromReq(req), body)
    res.status(201).json(ann)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al publicar'
    res.status(400).json({ error: message })
  }
})

router.patch('/announcements/:id', async (req, res, next) => {
  try {
    const ann = await updateAnnouncement(
      scopeFromReq(req),
      req.params.id,
      req.body as UpdateAnnouncementInput
    )
    if (!ann) {
      res.status(404).json({ error: 'Aviso no encontrado' })
      return
    }
    res.json(ann)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al actualizar'
    res.status(400).json({ error: message })
  }
})

router.delete('/announcements/:id', async (req, res, next) => {
  try {
    const ok = await deleteAnnouncement(scopeFromReq(req), req.params.id)
    if (!ok) {
      res.status(404).json({ error: 'Aviso no encontrado' })
      return
    }
    res.status(204).send()
  } catch (err) {
    next(err)
  }
})

router.get('/polls', async (req, res, next) => {
  try {
    res.json(await listPolls(scopeFromReq(req)))
  } catch (err) {
    next(err)
  }
})

router.post('/polls', async (req, res, next) => {
  try {
    const body = req.body as CreatePollInput
    if (!body.question || !body.options?.length) {
      res.status(400).json({ error: 'question y options son requeridos' })
      return
    }
    const poll = await createPoll(scopeFromReq(req), body)
    res.status(201).json(poll)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al crear encuesta'
    res.status(400).json({ error: message })
  }
})

router.post('/polls/:id/vote', async (req, res, next) => {
  try {
    const body = req.body as VotePollInput
    if (!body.optionId) {
      res.status(400).json({ error: 'optionId es requerido' })
      return
    }
    const poll = await votePoll(scopeFromReq(req), req.params.id, body.optionId)
    if (!poll) {
      res.status(404).json({ error: 'Encuesta no encontrada' })
      return
    }
    res.json(poll)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al votar'
    res.status(400).json({ error: message })
  }
})

router.get('/messages', async (req, res, next) => {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 80
    res.json(await listMessages(scopeFromReq(req), limit))
  } catch (err) {
    next(err)
  }
})

router.post('/messages', async (req, res, next) => {
  try {
    const body = req.body as CreateMessageInput
    if (!body.message?.trim()) {
      res.status(400).json({ error: 'message es requerido' })
      return
    }
    const msg = await createMessage(scopeFromReq(req), body)
    res.status(201).json(msg)
  } catch (err) {
    next(err)
  }
})

export default router
