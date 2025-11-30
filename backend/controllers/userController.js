const User = require("../models/User");
const Setting = require("../models/Setting");
const { hashPassword } = require("../utils/password");
const { updateProfileSchema } = require("../utils/validators");

async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user._id)
      .select("-passwordHash")
      .populate("settings");
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { error, value } = updateProfileSchema.validate(req.body);
    if (error)
      return res
        .status(400)
        .json({
          success: false,
          message: "Validation error",
          details: error.details.map((d) => d.message),
        });

    const updates = {};
    if (value.username) updates.username = value.username;
    if (value.email) updates.email = value.email;
    if (value.password)
      updates.passwordHash = await hashPassword(value.password);

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
    }).select("-passwordHash");
    res.json({ success: true, data: user });
  } catch (err) {
    // duplicate key
    if (err.code === 11000)
      return res
        .status(400)
        .json({ success: false, message: "Email or username already in use" });
    next(err);
  }
}

async function deleteAccount(req, res, next) {
  try {
    // delete user resources: settings, messages, refresh tokens
    const userId = req.user._id;
    await Setting.deleteOne({ userId });
    // messages deletion delegated to message controller route if needed
    await User.deleteOne({ _id: userId });
    res.json({ success: true, message: "Account deleted" });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMe, updateProfile, deleteAccount };
