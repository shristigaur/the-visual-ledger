import User from '../models/User.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

export async function signup(req, res, next){
  try{
    const { username, password, name } = req.body
    const existing = await User.findOne({ username })
    if (existing) return res.status(400).json({ error: 'user exists' })
    const hash = await bcrypt.hash(password, 10)
    const u = await User.create({ username, passwordHash: hash, name, trust: 1 })
    res.status(201).json({ id: u._id, username: u.username, name: u.name })
  }catch(err){next(err)}
}

export async function login(req, res, next){
  try{
    const { username, password } = req.body
    const u = await User.findOne({ username })
    if (!u) return res.status(401).json({ error: 'invalid' })
    const ok = await bcrypt.compare(password, u.passwordHash)
    if (!ok) return res.status(401).json({ error: 'invalid' })
    const token = jwt.sign({ id: u.id, username: u.username }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' })
    res.json({ token, user: { id: u.id, username: u.username, name: u.name, trust: u.trust } })
  }catch(err){next(err)}
}

export async function profile(req, res, next){
  try{
    const user = await User.findById(req.userId).lean()
    if (!user) return res.status(404).json({ error: 'not found' })
    res.json({ id: user._id, username: user.username, name: user.name, trust: user.trust })
  }catch(err){next(err)}
}

export async function listUsers(req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 }).lean()
    const normalized = users.map(u => ({ id: u._id, username: u.username, name: u.name, trust: u.trust, createdAt: u.createdAt }))
    res.json(normalized)
  } catch (err) { next(err) }
}
