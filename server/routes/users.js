import express from 'express'
import User from '../models/User.js'

const router = express.Router()

router.get('/', async (req, res) => {
  const users = await User.find().lean()
  res.json(users)
})

router.get('/:id', async (req, res) => {
  const u = await User.findOne({ id: req.params.id }).lean()
  if (!u) return res.status(404).json({ error: 'not found' })
  res.json(u)
})

router.post('/', async (req, res) => {
  const u = new User(req.body)
  await u.save()
  res.status(201).json(u)
})

router.put('/:id', async (req, res) => {
  const upd = await User.findOneAndUpdate({ id: req.params.id }, { $set: req.body }, { new: true }).lean()
  res.json(upd)
})

export default router
