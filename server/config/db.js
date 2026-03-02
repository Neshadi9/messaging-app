import mongoose, { connect } from "mongoose";
import dotenv from 'dotenv'

dotenv.config()
export const connectDb = async () => {
    try{
        const MONGODB_URI = process.env.MONGODB_URI
        if (!MONGODB_URI) {
            throw new Error("MONGODB_URI is not defined in .env")
        }
        const conn = await mongoose.connect(MONGODB_URI)
        console.log(`MongoDB Connected: ${conn.connection.host} ✅`)
    } catch (err) {
        console.error(`Error: ${err.message} ❌`)
    }
}