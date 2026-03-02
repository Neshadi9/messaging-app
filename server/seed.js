import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/user.js';
import dotenv from 'dotenv';
import { connectDb } from './config/db.js';


dotenv.config()
const seedUsers = async () => {
    try {

        await connectDb()
        console.log("Connected to MongoDB for seeding...");

        const users = [];
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);
        for (let i = 1; i <= 10; i++) {
            users.push({
                username: `User_Nesha_${i}`,
                password: hashedPassword,
            });
        }
        await User.insertMany(users);
        console.log("Successfully added 10 dummy users! Password for all is: password123");

        process.exit();
    } catch (err) {
        console.error("Seeding failed:", err);
        process.exit(1);
    }
};

seedUsers();