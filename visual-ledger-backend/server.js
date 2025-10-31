import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from './config/db.js'
import userRoutes from './routes/userRoutes.js'
import itemRoutes from './routes/itemRoutes.js'

dotenv.config()
const app = express()
app.use(cors())
app.use(express.json({ limit: '10mb' }))
// serve uploaded files so images are accessible at /uploads/...
app.use('/uploads', express.static('uploads'))

connectDB()

app.use('/api/users', userRoutes)
app.use('/api/items', itemRoutes)

app.get('/api/health', (req, res) => res.json({ ok: true }))

const PORT = process.env.PORT || 4001
app.listen(PORT, () => console.log(`visual-ledger-backend listening on ${PORT}`))
