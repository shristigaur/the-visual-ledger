import express from 'express'
import multer from 'multer'
import path from 'path'
import { listItems, getItem, createItem, updateItem, deleteItem } from '../controllers/itemController.js'
import auth from '../middleware/authMiddleware.js'

const router = express.Router()
// store uploads with original file extension so static serving can infer mime type
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/images'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ''
    const name = `${Date.now()}-${Math.random().toString(36).slice(2,8)}${ext}`
    cb(null, name)
  }
})
const upload = multer({ storage })

router.get('/', listItems)
router.get('/:id', getItem)
router.post('/', auth, createItem)
router.put('/:id', auth, updateItem)
router.delete('/:id', auth, deleteItem)
// allow unauthenticated photo uploads for demo
router.post('/:id/photo', upload.single('photo'), (req, res) => {
  // returns the stored filename and absolute URL so frontend can load the image directly
  const base = `${req.protocol}://${req.get('host')}`
  res.json({ filename: req.file.filename, url: `${base}/uploads/images/${req.file.filename}` })
})

export default router
