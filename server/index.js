import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { connectDb } from "./config/db.js";
import auth from "./routes/auth.js";
import messageRoutes from "./routes/messageRoutes.js";
import Message from "./models/message.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

const app = express();

// Match CORS between HTTP + Socket.IO
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

const server = http.createServer(app);

connectDb();

app.use(express.static(path.join(__dirname, "public")));
app.use("/api/auth", auth);
app.use("/api/messages", messageRoutes);

const io = new Server(server, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;

  if (!userId) {
    socket.disconnect(true);
    return;
  }

  socket.join(String(userId));
  console.log(`User ${userId} joined their private room`);

  socket.on("send_message", async (data) => {
    try {
      const receiver = data?.receiver;
      const text = data?.text;
      const tempId = data?.tempId;

      if (!receiver || !text?.trim()) return;

      // IMPORTANT: do NOT trust sender from client
      const sender = userId;

      const newMessage = await Message.create({
        sender,
        receiver,
        text,
        // If you store read status in DB, default false
        // read: false,
      });

      // send to receiver only
      io.to(String(receiver)).emit("receive_message", newMessage);

      // confirm only back to sender
      io.to(String(sender)).emit("message_confirmed", {
        tempId,
        realId: newMessage._id,
        status: "sent",
      });
    } catch (err) {
      console.error("Error sending message:", err);
    }
  });

  socket.on("mark_as_read", ({ senderId, receiverId }) => {
    // Only allow the connected user to claim they are the reader
    if (String(receiverId) !== String(userId)) return;

    // Notify the original sender that receiver read the messages
    socket.to(String(senderId)).emit("messages_read", { readBy: receiverId });
  });

  socket.on("disconnect", () => {
    console.log(`User ${userId} left their private room`);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});