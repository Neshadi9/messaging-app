import bcrypt from 'bcryptjs'
import User from '../models/user.js'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'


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
        return res.status(500).json({ success: false, message: error.message })
    }
}