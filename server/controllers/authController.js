import bcrypt from 'bcryptjs'
import User from '../models/user.js'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
import Message from '../models/message.js'


export const register = async(req, res) => {
    try{
        const { username, password } = req.body

        const userExists = await User.findOne({ username })
        if(userExists){
            return res.status(400).json({message: "Username already taken"})
        }
        
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const user = await User.create({
            username,
            password: hashedPassword
        })

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            userId: user._id
        })
    } catch(err){
        res.status(500).json({
            success: false,
            message: err.message
        })
    }
}

export const login = async(req, res) => {
    try{
        const { username, password } = req.body

        const user = await User.findOne({ username }).select('+password')

        if(!user){
            return res.status(401).json({ message: "Invalid credentials" })
        }
        
        const isMatch = await bcrypt.compare(password, user.password)

        if(!isMatch){
            return res.status(401).json({ message: "Invalid credentials" })
        }

        const token = jwt.sign(
            {id: user._id},
            process.env.JWT_SECRET,
            { expiresIn: '3d'}
        )

        res.status(200).json({
            success: true,
            token,
            message: "Login Successful",
            user: {
                id: user._id,
                username: user.username
            }
        })
    } catch(err){
        return res.status(500).json({ success: false, message: err.message })
    }
}

export const getAllUsers = async (req, res) => {
    try {
        const loggedInUserId = req.user.id; // Or req.user._id depending on your middleware

        // 1. Get all other users
        const users = await User.find({ _id: { $ne: loggedInUserId } }).select('-password');

        // 2. Loop through users and attach the "Live" unread count from the Message collection
        const usersWithUnreadCounts = await Promise.all(
            users.map(async (user) => {
                const unreadCount = await Message.countDocuments({
                    sender: user._id,       // They sent it
                    receiver: loggedInUserId, // To you
                    read: false              // You haven't seen it yet
                });

                // Combine the Mongoose document with the new count field
                return {
                    ...user.toObject(), // Convert Mongoose doc to plain JS object
                    unreadCount
                };
            })
        );

        res.status(200).json(usersWithUnreadCounts);
    } catch (err) {
        console.error("Error in getAllUsers:", err);
        res.status(500).json({ message: "Server error fetching users" });
    }
};