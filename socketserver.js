require("dotenv").config();
const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);

const CLIENT_URL = process.env.CLIENT_URL || "";
const PORT = Number(process.env.SOCKET_PORT || process.env.PORT || 3002);
const allowedOrigin = CLIENT_URL || false;

app.use(
  cors({
    origin: allowedOrigin,
    methods: ["GET", "POST"],
  })
);

const io = socketIo(server, {
  cors: {
    origin: allowedOrigin,
    methods: ["GET", "POST"],
  },
});

let onlineUsers = 0;

io.on("connection", (socket) => {
  onlineUsers++;
  io.emit("onlineUsers", onlineUsers);

  socket.on("disconnect", () => {
    onlineUsers = Math.max(0, onlineUsers - 1);
    io.emit("onlineUsers", onlineUsers);
  });
});

app.use(express.json());

app.post("/send-message", (req, res) => {
  const {
    text,
    sender,
    userId,
    roomId,
    categoryId,
    _id,
    ratings,
    role,
    createdAt,
    attachments,
    image,
    banner,
  } = req.body;
  io.emit("message", {
    text,
    sender,
    userId,
    roomId,
    categoryId,
    _id,
    ratings,
    role,
    createdAt,
    attachments,
    image,
    banner,
  });
  res.status(200).send("Message sent to clients");
});

app.post("/update-message", (req, res) => {
  const {
    _id,
    text,
    sender,
    userId,
    roomId,
    attachments,
    role,
    image,
    banner,
    updatedAt,
    ratings,
  } = req.body;
  io.emit("update-message", {
    _id,
    text,
    sender,
    userId,
    roomId,
    attachments: attachments || [],
    role,
    image,
    banner,
    updatedAt,
    ratings: ratings || [],
  });
  res.status(200).send("Message update sent to clients");
});

app.post("/create-modVote", (req, res) => {
  io.emit("new-modVote", req.body);
  res.status(200).json({ message: "Vote broadcasted" });
});

app.post("/create-poll", (req, res) => {
  io.emit("new-poll", req.body);
  res.status(200).json({ message: "Poll broadcasted" });
});

app.post("/send-tunder-message", (req, res) => {
  const { text, sender, name, roomId, _id, createdAt } = req.body;
  io.emit("tunder-message", {
    text,
    userId: sender,
    name,
    roomId,
    _id,
    createdAt,
  });
  res.status(200).send("Message sent to clients");
});

app.post("/new-match", (req, res) => {
  const { _id, users, createdAt, expires, messages } = req.body;
  if (!_id || !users || users.length !== 2) {
    return res.status(400).json({ error: "Invalid room data" });
  }
  io.emit("new-match", { _id, users, messages, expires, createdAt });
  res.status(200).json({ message: "Room broadcasted" });
});

app.post("/mute-user", (req, res) => {
  const { userId, muteEnds } = req.body;
  io.emit("userMuted", { userId, muteEnds });
  res.status(200).send("Mute event sent to clients");
});

app.get("/online-users", (req, res) => {
  res.status(200).json({ onlineUsers });
});

app.post("/logout-all", (req, res) => {
  io.emit("logout");
  res.status(200).json({
    message: "Minden kliens kijelentkeztetése elindítva",
    details: { success: true },
  });
});

server.listen(PORT, () => {
  console.log(`Socket server running on port ${PORT}`);
});
