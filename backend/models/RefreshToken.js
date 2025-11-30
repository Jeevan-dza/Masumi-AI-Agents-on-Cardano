const mongoose = require("mongoose");
const { Schema } = mongoose;

// Store refresh tokens to allow revocation and rotation
const refreshTokenSchema = new Schema({
  token: { type: String, required: true, index: true },
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("RefreshToken", refreshTokenSchema);
