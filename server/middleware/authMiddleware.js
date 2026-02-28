import jwt from 'jsonwebtoken'
import User from '../models/user.js'
import dotenv from 'dotenv'

export const protect = async(req, res, next) => {
    
    if(req.headers.authorization && req.headers.authorization.startswith('Bearer')){
        try{
            const token = req.headers.authorization.split(' ')[1]
            if(!token){
                res.status(401).json({ message: "Not authorized, no token" })
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET)

            req.user = await User.findById(decoded.id).select('-password')
            next()
        } catch (err) {
            res.status(401).json({ message: "Not authorized, token failed" });
        }
    }
    return res.status(401).json({ message: "Not authorized, no header found" });
}
