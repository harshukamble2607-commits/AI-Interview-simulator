import express from 'express'
import { register, login, getMe, logout, updateProfile, updatePreferences, changePassword } from '../controllers/authController.js'
import { authenticate } from '../middleware/auth.js'
import { registerValidation, loginValidation } from '../middleware/validation.js'

const router = express.Router()

router.post('/register', registerValidation, register)
router.post('/login', loginValidation, login)
router.get('/me', authenticate, getMe)
router.post('/logout', authenticate, logout)
router.put('/profile', authenticate, updateProfile)
router.put('/preferences', authenticate, updatePreferences)
router.put('/password', authenticate, changePassword)

export default router