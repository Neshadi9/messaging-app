import jwt from "jsonwebtoken";
import User from "../models/user.js";
import dotenv from "dotenv";

export const protect = async(req, res, next) => {
    
    if(req.headers.authorization && req.headers.authorization.startsWith('Bearer')){
        try{
            const token = req.headers.authorization.split(' ')[1]
            if(!token){
                return res.status(401).json({ message: "Not authorized, no token" })  
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET)

            req.user = await User.findById(decoded.id).select('-password')
            return next()  // Add return - CRITICAL!
        } catch (err) {
            return res.status(401).json({ message: "Not authorized, token failed" }); 
        }
    }
    return res.status(401).json({ message: "Not authorized, no header found" });
}