import express from 'express'
import { protect } from '../middleware/authMiddleware.js'
import Message from '../models/message.js'

const router = express.Router()

router.get('/', protect, async(req, res) => {
    try{
        const messages = await Message.find().populate('sender', 'username')
        res.json(messages)
    } catch(err){
        res.status(500).json({ message: err.message })
    }
})

router.get('/:otherUserId', protect, async (req, res) => {
    try {
        const myId = req.user._id;
        const { otherUserId } = req.params;

        const messages = await Message.find({
            $or: [
                { sender: myId, receiver: otherUserId },
                { sender: otherUserId, receiver: myId }
            ]
        }).sort({ createdAt: 1 });

        res.status(200).json(messages);
    } catch (err) {
        res.status(500).json({ message: "Error fetching history" });
    }
})

router.put('/read/:senderId', protect, async (req, res) => {
    try {
        await Message.updateMany(
            { sender: req.params.senderId, receiver: req.user._id, read: false },
            { $set: { read: true } }
        );
        res.json({ message: "Messages marked as read" });
    } catch (err) {
        res.status(500).json({ message: "Failed to mark messages as read" });
    }
})

export default router