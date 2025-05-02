// server.js (Express + Socket.io szerver)
require("dotenv").config(); // Ezt add a fájl legelejére
const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");
const { imageOptimizer } = require("next/dist/server/image-optimizer");

const app = express();
const server = http.createServer(app);

// Környezeti változó beolvasása
const CLIENT_URL = process.env.CLIENT_URL;

// CORS beállítások
app.use(
  cors({
    origin: CLIENT_URL,
    methods: ["GET", "POST"],
  })
);

const io = socketIo(server, {
  cors: {
    origin: "*", // Engedélyezzük minden forrásból
    methods: ["GET", "POST"],
  },
});

// Online userek számának tárolása
let onlineUsers = 0;

io.on("connection", (socket) => {
  // Új kapcsolat esetén növeljük a számlálót
  onlineUsers++;
  console.log("Client connected. Online users:", onlineUsers);

  // Minden kliensnek elküldjük az aktuális online felhasználók számát
  io.emit("onlineUsers", onlineUsers);

  socket.on("disconnect", () => {
    // Kilépés esetén csökkentjük a számlálót
    onlineUsers--;
    console.log("Client disconnected. Online users:", onlineUsers);
    // Frissített szám elküldése minden kliensnek
    io.emit("onlineUsers", onlineUsers);
  });
});

app.use(express.json());

// Fórum üzenetküldés
app.post("/send-message", (req, res) => {
  console.log("niggerfasz");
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
  console.log("üzenet elküldve niggers");
  console.log(CLIENT_URL);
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

// Üzenet módosítása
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
  console.log("Üzenet módosítva:", { _id, text, roomId });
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

//Mod vote létrehozása
app.post("/create-modVote", (req, res) => {
  const voteData = req.body;
  io.emit("new-modVote", voteData); // Küldés minden kliensnek
  res.status(200).json({ message: "Vote broadcasted" });
});

//Poll létrehozása
app.post("/create-poll", (req, res) => {
  const pollData = req.body;
  io.emit("new-poll", pollData); // Küldés minden kliensnek
  res.status(200).json({ message: "Poll broadcasted" });
});

// Tündér üzenetküldés
app.post("/send-tunder-message", (req, res) => {
  const { text, sender, name, roomId, _id, createdAt } = req.body;
  console.log(req.body);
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

// Új match létrehozása
app.post("/new-match", async (req, res) => {
  const { _id, users, createdAt, expires, messages } = req.body;

  // Ellenőrizzük, hogy az adat helyes-e
  if (!_id || !users || users.length !== 2) {
    return res.status(400).json({ error: "Invalid room data" });
  }

  // Küldjük a klienseknek a teljes struktúrát
  io.emit("new-match", {
    _id,
    users, // Már tartalmazza a neveket az API-tól
    messages,
    expires,
    createdAt,
  });

  res.status(200).json({ message: "Room broadcasted" });
});

// Felhasználó némítása
app.post("/mute-user", (req, res) => {
  const { userId, muteEnds } = req.body;
  io.emit("userMuted", { userId, muteEnds });
  res.status(200).send("Mute event sent to clients");
});

// Online userek lekérdezése
app.get("/online-users", (req, res) => {
  res.status(200).json({ onlineUsers });
});

// Minden felhasználó kijelentkeztetése
app.post("/logout-all", async (req, res) => {
  try {
    io.emit("logout"); // Üzenet minden kliensnek
    res.status(200).json({
      message: "Minden kliens kijelentkeztetése elindítva",
      details: {
        success: true,
        message: "Kijelentkeztetési kérelem elküldve minden kliensnek",
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

server.listen(3002, () => {
  console.log("Socket server running on port 3002");
});
