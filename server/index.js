import express from 'express'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import cors from 'cors'
import postsRouter from './routes/posts.js'
import usersRouter from './routes/users.js'
import eventsRouter from './routes/events.js'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json({ limit: '10mb' }))

const PORT = process.env.PORT || 4000

// connect
const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/visual_ledger'
mongoose.connect(uri, { autoIndex: true })
  .then(() => console.log('MongoDB connected'))
  .catch((e) => console.error('Mongo connect error', e))

// routes
app.use('/api/posts', postsRouter)
app.use('/api/users', usersRouter)
app.use('/api/events', eventsRouter)

app.get('/api/health', (req, res) => res.json({ ok: true }))

app.listen(PORT, () => console.log(`Server listening on ${PORT}`))
