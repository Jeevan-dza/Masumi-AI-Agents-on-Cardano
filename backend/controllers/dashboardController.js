const Message = require("../models/Message");
const User = require("../models/User");

async function getDashboard(req, res, next) {
  try {
    const userId = req.user._id;
    const totalMessages = await Message.countDocuments({ userId });
    const recent = await Message.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    const user = await User.findById(userId).select("email username createdAt");

    res.json({ success: true, data: { user, totalMessages, recent } });
  } catch (err) {
    next(err);
  }
}

module.exports = { getDashboard };
