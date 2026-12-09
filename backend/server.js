const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const networkRoutes = require("./routes/networkRoutes");
const jobRoutes = require("./routes/jobRoutes");
const chatRoutes = require("./routes/chatRoutes");
const Message = require("./models/Message");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json({ limit: "5mb" }));

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected Successfully!"))
  .catch((err) => console.error("MongoDB Connection Error:", err));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/network", networkRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/chat", chatRoutes);

app.get("/", (req, res) => {
  res.send("CampusConnect Backend is Running!");
});

// Real-Time Socket.io Logic
const onlineUsers = new Map(); // userId -> socketId

io.on("connection", (socket) => {
  socket.on("register", (userId) => {
    if (userId) {
      onlineUsers.set(userId, socket.id);
    }
  });

  socket.on("send_message", async ({ senderId, receiverId, text, resumeLink }) => {
    try {
      const newMsg = await Message.create({
        senderId,
        receiverId,
        text,
        resumeLink: resumeLink || ""
      });

      // Receiver agar online hai toh turant real-time deliver karo
      const receiverSocketId = onlineUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("receive_message", newMsg);
      }

      // Sender ko confirmation bhejo
      socket.emit("receive_message", newMsg);
    } catch (err) {
      console.error("Socket message error:", err);
    }
  });

  socket.on("disconnect", () => {
    for (const [uid, sid] of onlineUsers.entries()) {
      if (sid === socket.id) {
        onlineUsers.delete(uid);
        break;
      }
    }
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});