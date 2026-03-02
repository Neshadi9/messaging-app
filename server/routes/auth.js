import express from 'express'
import { getAllUsers, login, register } from '../controllers/authController.js'
import { protect } from '../middleware/authMiddleware.js'

const router = express.Router()

router.post('/register', register)
router.post('/login', login)

router.get('/profile', protect, (req, res) =>{
    res.json({
        message: `Welcome ${req.user.username}`,
        user: req.user
    })
})

router.get('/users', protect, getAllUsers)

export default router