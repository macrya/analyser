const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  lastActive: {
    type: Date,
    default: Date.now,
  },
  settings: {
    locationTracking: { type: Boolean, default: true },
    sleepTracking: { type: Boolean, default: true },
    photoBackup: { type: Boolean, default: true },
    speechAnalysis: { type: Boolean, default: true },
    notifications: { type: Boolean, default: true },
  },
});

module.exports = mongoose.model('User', userSchema);
