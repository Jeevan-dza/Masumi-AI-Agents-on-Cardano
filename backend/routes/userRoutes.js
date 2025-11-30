const express = require("express");
const router = express.Router();
const {
  getMe,
  updateProfile,
  deleteAccount,
} = require("../controllers/userController");
const authMiddleware = require("../middlewares/authMiddleware");

router.get("/me", authMiddleware, getMe);
router.put("/me", authMiddleware, updateProfile);
router.delete("/me", authMiddleware, deleteAccount);

module.exports = router;
