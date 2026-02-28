import express from 'express'
import { protect } from '../middleware/authMiddleware'
import Message from '../models/message'

const router = express.Router()

router.get('/', protect, async(req, res) => {
    try{
        const messages = await Message.find().populate('sender', 'username')
        res.json(messages)
    } catch(err){
        res.status(500).json({ message: err.message })
    }
})

export default router