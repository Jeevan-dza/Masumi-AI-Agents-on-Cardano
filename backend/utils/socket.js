const { Server } = require("socket.io");
const Message = require("../models/Message");

let io;

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("New client connected:", socket.id);

    socket.on("sendMessage", async (data) => {
      try {
        const { userId, chatId, content, role } = data;
        const message = new Message({ userId, chatId, content, role });
        await message.save();

        io.emit("receiveMessage", message);
      } catch (err) {
        console.error("Error saving message:", err);
      }
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });
}

function getSocketInstance() {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
}

module.exports = { initSocket, getSocketInstance };
