const express = require("express");
const axios = require("axios");
const router = express.Router();

// Route: POST /api/chat
router.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;

    // 1. Send the message to the Python Brain (Port 8000)
    // Make sure your Python server is running on port 8000!
    const pythonResponse = await axios.post("http://127.0.0.1:8000/chat", {
      message: userMessage,
    });

    // backend/routes/aiRoutes.js

// ...
const aiData = pythonResponse.data;

// CHANGE THIS PART:
// If your frontend expects 'message', map 'content' to 'message'
res.json({
    ...aiData,
    message: aiData.content, // <--- Translator line
    reply: aiData.content    // <--- Cover both bases
});

    // 3. Send it to the Frontend
    res.json(aiData);
  } catch (error) {
    console.error("❌ Python AI Error:", error.message);
    res.status(500).json({
      content:
        "I cannot reach the AI brain right now. Please make sure the Python server is running!",
      intent: "error",
    });
  }
});

module.exports = router;
