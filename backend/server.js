const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/health_tracker';

mongoose
  .connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Import models
const User = require('./models/User');
const LocationData = require('./models/LocationData');
const SleepData = require('./models/SleepData');
const PhotoData = require('./models/PhotoData');
const SpeechData = require('./models/SpeechData');

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// User routes
app.post('/api/users/register', async (req, res) => {
  try {
    const { email, name } = req.body;
    const user = new User({ email, name });
    await user.save();
    res.status(201).json({ success: true, user });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Location routes
app.post('/api/locations', async (req, res) => {
  try {
    const locationData = new LocationData(req.body);
    await locationData.save();
    res.status(201).json({ success: true, data: locationData });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.get('/api/locations/:userId', async (req, res) => {
  try {
    const locations = await LocationData.find({ userId: req.params.userId })
      .sort({ timestamp: -1 })
      .limit(100);
    res.json({ success: true, data: locations });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Sleep routes
app.post('/api/sleep', async (req, res) => {
  try {
    const sleepData = new SleepData(req.body);
    await sleepData.save();
    res.status(201).json({ success: true, data: sleepData });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.get('/api/sleep/:userId', async (req, res) => {
  try {
    const sleepData = await SleepData.find({ userId: req.params.userId })
      .sort({ startTime: -1 })
      .limit(30);
    res.json({ success: true, data: sleepData });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Photo routes
app.post('/api/photos', upload.single('photo'), async (req, res) => {
  try {
    const photoData = new PhotoData({
      userId: req.body.userId,
      filePath: req.file.path,
      fileName: req.file.filename,
      fileSize: req.file.size,
      timestamp: req.body.timestamp || new Date(),
    });
    await photoData.save();
    res.status(201).json({ success: true, data: photoData });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.get('/api/photos/:userId', async (req, res) => {
  try {
    const photos = await PhotoData.find({ userId: req.params.userId })
      .sort({ timestamp: -1 })
      .limit(100);
    res.json({ success: true, data: photos });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Speech routes
app.post('/api/speech', async (req, res) => {
  try {
    const speechData = new SpeechData(req.body);
    await speechData.save();
    res.json({ success: true, data: speechData });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

app.get('/api/speech/:userId', async (req, res) => {
  try {
    const speechData = await SpeechData.find({ userId: req.params.userId })
      .sort({ timestamp: -1 })
      .limit(50);
    res.json({ success: true, data: speechData });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Analytics routes
app.get('/api/analytics/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { startDate, endDate } = req.query;

    const dateFilter = {
      userId,
    };

    if (startDate && endDate) {
      dateFilter.timestamp = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const [locations, sleep, photos, speech] = await Promise.all([
      LocationData.countDocuments(dateFilter),
      SleepData.find({ userId, startTime: dateFilter.timestamp }),
      PhotoData.countDocuments(dateFilter),
      SpeechData.find({ userId, timestamp: dateFilter.timestamp }),
    ]);

    const avgSleep =
      sleep.length > 0
        ? sleep.reduce((sum, s) => sum + s.durationHours, 0) / sleep.length
        : 0;

    const sentimentCounts = speech.reduce(
      (acc, s) => {
        acc[s.sentiment] = (acc[s.sentiment] || 0) + 1;
        return acc;
      },
      { Positive: 0, Neutral: 0, Negative: 0 }
    );

    res.json({
      success: true,
      data: {
        locationCount: locations,
        sleepSessions: sleep.length,
        averageSleep: avgSleep.toFixed(1),
        photoCount: photos,
        speechRecordings: speech.length,
        sentimentAnalysis: sentimentCounts,
      },
    });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
});

module.exports = app;
