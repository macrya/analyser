const mongoose = require('mongoose');

const sleepDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  startTime: {
    type: Date,
    required: true,
  },
  endTime: {
    type: Date,
    required: true,
  },
  durationMinutes: {
    type: Number,
    required: true,
  },
  durationHours: {
    type: Number,
    required: true,
  },
  quality: {
    type: String,
    enum: ['Excellent', 'Good', 'Fair', 'Poor'],
    required: true,
  },
  date: {
    type: String,
    required: true,
  },
  notes: {
    type: String,
  },
  deepSleepMinutes: {
    type: Number,
  },
  interruptions: {
    type: Number,
    default: 0,
  },
});

sleepDataSchema.index({ userId: 1, startTime: -1 });

module.exports = mongoose.model('SleepData', sleepDataSchema);
