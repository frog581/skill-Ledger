const mongoose = require('mongoose');

const userProfileSchema = new mongoose.Schema(
  {
    walletAddress: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: { type: String, default: '', trim: true },
    bio: { type: String, default: '', trim: true },
    avatarUrl: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.models.UserProfile || mongoose.model('UserProfile', userProfileSchema);
