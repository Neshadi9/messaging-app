import express from 'express'
import http from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url';
import dotenv from 'dotenv'
import { connectDb } from './config/db.js'
import auth from './routes/auth.js'
import Message from './models/message.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.join(__dirname, '.env') }); 

const PORT = process.env.PORT || 5000
const app = express()
app.use(cors())

const server = http.createServer(app)


connectDb()

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json())
app.use('/api/auth', auth);

const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
})

io.on('connection', (socket) => {
    const userId = socket.handshake.query.userId

    if(userId){
        socket.join(userId)
        console.log(`User ${userId} joined their private room`)
    }

    socket.on('send_message', async (data)=>{
        const { senderId, receiverId, text } = data
        try{
            const newMessage = Message.create({
                sender: senderId,
                receiver: receiverId,
                text: text
            })
            

            io.to(receiverId).to(senderId).emit('receive_message', newMessage)
        } catch(err){
            console.error("Error sending message:", err)
        }
    })

    socket.on('disconnect', () => {
    console.log('User Disconnected', socket.id)
  });
})

server.listen(PORT, ()=>{
    console.log(`Server running on http://localhost:${PORT}`)
})