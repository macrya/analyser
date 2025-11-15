const mongoose = require('mongoose');

const photoDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  filePath: {
    type: String,
    required: true,
  },
  fileName: {
    type: String,
    required: true,
  },
  fileSize: {
    type: Number,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  width: {
    type: Number,
  },
  height: {
    type: Number,
  },
  tags: [{
    type: String,
  }],
  description: {
    type: String,
  },
  location: {
    latitude: Number,
    longitude: Number,
  },
});

photoDataSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('PhotoData', photoDataSchema);
