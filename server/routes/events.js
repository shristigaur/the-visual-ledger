import express from 'express'
import Event from '../models/Event.js'

const router = express.Router()

router.get('/', async (req, res) => {
  const events = await Event.find().sort({ at: -1 }).lean()
  res.json(events)
})

router.post('/', async (req, res) => {
  const ev = new Event(req.body)
  await ev.save()
  res.status(201).json(ev)
})

export default router
