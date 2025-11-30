/**
 * Entry point
 * Start with: node server.js
 * During dev: npm run dev
 * Make sure to create .env from .env.example
 * Frontend should use `FRONTEND_URL` as the allowed origin.
 */

require("dotenv").config();
const http = require("http");
const app = require("./app");
const { connectDB } = require("./config/db");
const { initSocket } = require("./utils/socket");

const PORT = process.env.PORT || 5000;

// connect DB
connectDB()
  .then(() => {
    const server = http.createServer(app);

    // init socket.io with server
    initSocket(server);

    server.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server", err);
    process.exit(1);
  });
