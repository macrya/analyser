const mongoose = require('mongoose');

const locationDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  latitude: {
    type: Number,
    required: true,
  },
  longitude: {
    type: Number,
    required: true,
  },
  accuracy: {
    type: Number,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  activity: {
    type: String,
    enum: ['stationary', 'walking', 'running', 'driving', 'unknown'],
    default: 'unknown',
  },
  address: {
    type: String,
  },
});

locationDataSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('LocationData', locationDataSchema);
