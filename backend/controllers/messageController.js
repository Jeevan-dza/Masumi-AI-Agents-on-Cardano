const Message = require("../models/Message");
const { messageSchema } = require("../utils/validators");

// POST /api/messages
async function postMessage(req, res, next) {
  try {
    const { error, value } = messageSchema.validate(req.body);
    if (error)
      return res
        .status(400)
        .json({
          success: false,
          message: "Validation failed",
          details: error.details.map((d) => d.message),
        });

    const msg = new Message({
      userId: req.user._id,
      chatId: value.chatId || `${req.user._id}`,
      content: value.content,
      role: value.role,
      metadata: { recipientId: value.recipientId },
    });
    await msg.save();

    // socket emission handled by socket util
    res.status(201).json({ success: true, data: msg });
  } catch (err) {
    next(err);
  }
}

// GET /api/messages?chatId=&page=&limit=
async function getMessages(req, res, next) {
  try {
    const chatId = req.query.chatId || `${req.user._id}`;
    const page = parseInt(req.query.page || "1", 10);
    const limit = Math.min(parseInt(req.query.limit || "20", 10), 100);

    const query = { chatId };

    const total = await Message.countDocuments(query);
    const messages = await Message.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.json({ success: true, data: { total, page, limit, messages } });
  } catch (err) {
    next(err);
  }
}

module.exports = { postMessage, getMessages };
