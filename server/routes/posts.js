import express from 'express'
import Post from '../models/Post.js'

const router = express.Router()

router.get('/', async (req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 }).lean()
  res.json(posts)
})

router.get('/:id', async (req, res) => {
  const p = await Post.findOne({ id: req.params.id }).lean()
  if (!p) return res.status(404).json({ error: 'not found' })
  res.json(p)
})

router.post('/', async (req, res) => {
  const p = new Post(req.body)
  await p.save()
  res.status(201).json(p)
})

router.put('/:id', async (req, res) => {
  const upd = await Post.findOneAndUpdate({ id: req.params.id }, { $set: req.body }, { new: true }).lean()
  res.json(upd)
})

router.delete('/:id', async (req, res) => {
  await Post.deleteOne({ id: req.params.id })
  res.json({ ok: true })
})

export default router
