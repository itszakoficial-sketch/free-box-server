require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const economyRoutes = require("./routes/economyRoutes");
const shopRoutes = require("./routes/shopRoutes");
const friendRoutes = require("./routes/friendRoutes");
const statsRoutes = require("./routes/statsRoutes");
const socketHandler = require("./socket");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*", // Allow all origins for now, restrict in production
    methods: ["GET", "POST"],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB conectado com sucesso!"))
  .catch((err) => console.error("Erro de conexão ao MongoDB:", err));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/economy", economyRoutes);
app.use("/api/shop", shopRoutes);
app.use("/api/friends", friendRoutes);
app.use("/api", statsRoutes); // Ranking routes are public, stats are private

// Socket.io
socketHandler(io);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
