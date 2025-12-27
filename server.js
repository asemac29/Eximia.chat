const express = require("express");
const mongoose = require("mongoose");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");

const authRoutes = require("./routes/auth");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: { origin: "*" }
});

mongoose.connect("mongodb://127.0.0.1/eximia_synergy");

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

require("./sockets")(io);

server.listen(5000, () => {
  console.log("Eximia Synergy server running on port 5000");
});
