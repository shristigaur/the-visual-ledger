import express from 'express'
import { signup, login, profile, listUsers } from '../controllers/userController.js'
import auth from '../middleware/authMiddleware.js'

const router = express.Router()

router.post('/signup', signup)
router.post('/login', login)
router.get('/me', auth, profile)
router.get('/', listUsers)

export default router
