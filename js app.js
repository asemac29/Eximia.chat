/**
 * Eximia Synergy Backend Application
 * WhatsApp-like Messaging Platform
 */

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const morgan = require("morgan");
const http = require("http");
const socketIO = require("socket.io");

// Routes
const authRoutes = require("./routes/auth");
const statusRoutes = require("./routes/status");

// App initialization
const app = express();
const server = http.createServer(app);

// Socket.IO
const io = socketIO(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

/* -----------------------------
   DATABASE CONNECTION
------------------------------ */
mongoose
  .connect("mongodb://127.0.0.1:27017/eximia_synergy", {
    useNewUrlParser: true,
    useUnifiedTopology: true
  })
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB error:", err));

/* -----------------------------
   MIDDLEWARE
------------------------------ */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// Serve uploaded media
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* -----------------------------
   API ROUTES
------------------------------ */
app.use("/api/auth", authRoutes);
app.use("/api/status", statusRoutes);

/* -----------------------------
   BASIC HEALTH CHECK
------------------------------ */
app.get("/", (req, res) => {
  res.json({
    app: "Eximia Synergy",
    status: "Running",
    version: "1.0.0"
  });
});

/* -----------------------------
   SOCKET.IO REAL-TIME ENGINE
------------------------------ */
io.on("connection", socket => {
  console.log("User connected:", socket.id);

  // Join private room
  socket.on("join", userId => {
    socket.join(userId);
  });

  // Real-time messaging
  socket.on("sendMessage", data => {
    io.to(data.receiverId).emit("receiveMessage", {
      senderId: data.senderId,
      message: data.message,
      time: new Date()
    });
  });

  // Real-time status update
  socket.on("newStatus", () => {
    socket.broadcast.emit("refreshStatus");
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

/* -----------------------------
   ERROR HANDLING
------------------------------ */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "Something went wrong"
  });
});

/* -----------------------------
   SERVER LISTEN
------------------------------ */
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Eximia Synergy server running on port ${PORT}`);
});

/* -----------------------------
   EXPORT (OPTIONAL)
------------------------------ */
module.exports = app;
