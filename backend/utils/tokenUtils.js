const jwt = require("jsonwebtoken");
const RefreshToken = require("../models/RefreshToken");

const ACCESS_EXPIRES = "15m";
const REFRESH_EXPIRES = "7d";

function generateAccessToken(payload) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET not set");
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: ACCESS_EXPIRES,
  });
}

function generateRefreshToken(payload) {
  if (!process.env.JWT_REFRESH_SECRET)
    throw new Error("JWT_REFRESH_SECRET not set");
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRES,
  });
}

async function saveRefreshToken(token, userId) {
  // calculate expiry from token
  const decoded = jwt.decode(token);
  const expiresAt =
    decoded && decoded.exp
      ? new Date(decoded.exp * 1000)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const doc = new RefreshToken({ token, userId, expiresAt });
  await doc.save();
  return doc;
}

async function revokeRefreshToken(token) {
  await RefreshToken.deleteOne({ token });
}

async function revokeUserRefreshTokens(userId) {
  await RefreshToken.deleteMany({ userId });
}

async function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

async function verifyRefreshToken(token) {
  const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  // ensure token exists in DB
  const found = await RefreshToken.findOne({ token });
  if (!found) throw new Error("Refresh token revoked");
  return payload;
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  saveRefreshToken,
  revokeRefreshToken,
  revokeUserRefreshTokens,
  verifyAccessToken,
  verifyRefreshToken,
};
