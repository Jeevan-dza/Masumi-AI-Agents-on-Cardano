const express = require("express");
const router = express.Router();
const {
  register,
  login,
  refresh,
  logout,
} = require("../controllers/authController");
const { authLimiter } = require("../middlewares/rateLimitMiddleware");
const authMiddleware = require("../middlewares/authMiddleware");

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/refresh", refresh);
router.post("/logout", authMiddleware, logout);

module.exports = router;
