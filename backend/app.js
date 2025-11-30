const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

// --- 1. Import your Route Files ---
const routesAuth = require("./routes/authRoutes");
const routesUser = require("./routes/userRoutes");
const routesMessage = require("./routes/messageRoutes");
const routesDashboard = require("./routes/dashboardRoutes");
const routesAI = require("./routes/aiRoutes"); // <--- ADDED THIS

const { errorHandler } = require("./middlewares/errorMiddleware");
const { requestLogger } = require("./middlewares/requestLogger");

require("dotenv").config();

const app = express();

// Basic security
app.use(helmet());

// CORS - allow frontend origin
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Logging
app.use(morgan("dev"));
app.use(requestLogger);

// Body parsing
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Rate limiter general
const generalLimiter = rateLimit({ windowMs: 60 * 1000, max: 300 });
app.use(generalLimiter);

// --- 2. Use the Routes ---
app.use("/api/auth", routesAuth);
app.use("/api/users", routesUser);
app.use("/api/messages", routesMessage);
app.use("/api/dashboard", routesDashboard);
app.use("/api", routesAI); // <--- ADDED THIS (Creates /api/chat)

// Health check
app.get("/health", (req, res) =>
  res.json({ success: true, uptime: process.uptime() })
);

// Error handler
app.use(errorHandler);

module.exports = app;