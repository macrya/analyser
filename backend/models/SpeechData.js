const mongoose = require('mongoose');

const speechDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  text: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  duration: {
    type: Number,
    required: true,
  },
  wordCount: {
    type: Number,
    required: true,
  },
  sentiment: {
    type: String,
    enum: ['Positive', 'Neutral', 'Negative'],
    required: true,
  },
  confidence: {
    type: Number,
    min: 0,
    max: 1,
  },
  language: {
    type: String,
    default: 'en-US',
  },
  emotions: {
    happy: Number,
    sad: Number,
    angry: Number,
    neutral: Number,
  },
  keywords: [{
    type: String,
  }],
});

speechDataSchema.index({ userId: 1, timestamp: -1 });

module.exports = mongoose.model('SpeechData', speechDataSchema);
