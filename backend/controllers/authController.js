const User = require("../models/User");
const Setting = require("../models/Setting");
const { hashPassword, comparePassword } = require("../utils/password");
const {
  generateAccessToken,
  generateRefreshToken,
  saveRefreshToken,
  revokeRefreshToken,
  verifyRefreshToken,
  revokeUserRefreshTokens,
} = require("../utils/tokenUtils");
const { registerSchema, loginSchema } = require("../utils/validators");

// Register
async function register(req, res, next) {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error)
      return res
        .status(400)
        .json({
          success: false,
          message: "Validation error",
          details: error.details.map((d) => d.message),
        });

    const { email, username, password } = value;
    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing)
      return res
        .status(400)
        .json({ success: false, message: "Email or username already in use" });

    const passwordHash = await hashPassword(password);
    const user = new User({ email, username, passwordHash });
    await user.save();

    // create default settings
    const setting = new Setting({ userId: user._id });
    await setting.save();
    user.settings = setting._id;
    await user.save();

    const accessToken = generateAccessToken({ id: user._id });
    const refreshToken = generateRefreshToken({ id: user._id });
    await saveRefreshToken(refreshToken, user._id);

    res
      .status(201)
      .json({
        success: true,
        data: {
          user: { id: user._id, email: user.email, username: user.username },
          accessToken,
          refreshToken,
        },
      });
  } catch (err) {
    next(err);
  }
}

// Login
async function login(req, res, next) {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error)
      return res
        .status(400)
        .json({
          success: false,
          message: "Validation error",
          details: error.details.map((d) => d.message),
        });

    const { email, password } = value;
    const user = await User.findOne({ email });
    if (!user)
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });

    const ok = await comparePassword(password, user.passwordHash);
    if (!ok)
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials" });

    const accessToken = generateAccessToken({ id: user._id });
    const refreshToken = generateRefreshToken({ id: user._id });
    await saveRefreshToken(refreshToken, user._id);

    res.json({ success: true, data: { accessToken, refreshToken } });
  } catch (err) {
    next(err);
  }
}

// Refresh token
async function refresh(req, res, next) {
  try {
    const token = req.body.refreshToken || req.cookies.refreshToken;
    if (!token)
      return res
        .status(400)
        .json({ success: false, message: "Refresh token required" });

    let payload;
    try {
      payload = await verifyRefreshToken(token);
    } catch (err) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid refresh token" });
    }

    // rotate tokens: revoke old, issue new
    await revokeRefreshToken(token);
    const newAccess = generateAccessToken({ id: payload.id });
    const newRefresh = generateRefreshToken({ id: payload.id });
    await saveRefreshToken(newRefresh, payload.id);

    res.json({
      success: true,
      data: { accessToken: newAccess, refreshToken: newRefresh },
    });
  } catch (err) {
    next(err);
  }
}

// Logout
async function logout(req, res, next) {
  try {
    const token = req.body.refreshToken || req.cookies.refreshToken;
    if (token) await revokeRefreshToken(token);
    // optional: revoke all tokens for user
    if (req.user && req.user._id) {
      await revokeUserRefreshTokens(req.user._id);
    }
    res.json({ success: true, message: "Logged out" });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, refresh, logout };
