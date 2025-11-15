# Health & Productivity Tracker

A comprehensive mobile application for tracking health and productivity metrics through location data, sleep patterns, photos, and speech analysis.

## Features

### 📍 Location Tracking
- Real-time GPS location tracking
- Location history with timestamps
- Activity detection
- Background location tracking support
- Privacy-focused local storage

### 😴 Sleep Pattern Tracking
- Start/stop sleep session tracking
- Sleep duration calculation
- Sleep quality assessment
- Weekly sleep pattern visualization
- Historical sleep data analysis

### 📸 Photo Journal
- Camera integration for daily photo capture
- Photo gallery import support
- Timestamped photo history
- Visual timeline of daily activities
- Photo metadata storage (size, dimensions, date)

### 🎤 Speech Analysis
- Real-time voice recording
- Speech-to-text transcription
- Sentiment analysis (Positive, Neutral, Negative)
- Word count and duration tracking
- Emotional pattern recognition

### 📊 Dashboard & Analytics
- Comprehensive health metrics overview
- Visual data representation with charts
- Daily, weekly, and monthly insights
- Trend analysis
- Personalized health recommendations

## Technology Stack

### Mobile App
- **Framework:** React Native 0.72
- **Navigation:** React Navigation 6
- **Charts:** React Native Chart Kit
- **Storage:** AsyncStorage
- **Permissions:** React Native Permissions

### Backend API
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Security:** Helmet, CORS, Rate Limiting
- **File Upload:** Multer

## Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- React Native development environment
- MongoDB (local or cloud instance)
- Android Studio (for Android) or Xcode (for iOS)

### Mobile App Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd analyser
```

2. Install dependencies:
```bash
npm install
```

3. Install iOS dependencies (macOS only):
```bash
cd ios
pod install
cd ..
```

4. Configure the API endpoint:
Edit `src/services/api.js` and update the `API_BASE_URL` to your backend server address.

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install backend dependencies:
```bash
npm install
```

3. Create environment configuration:
```bash
cp .env.example .env
```

4. Edit `.env` and configure your MongoDB connection:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/health_tracker
NODE_ENV=development
```

5. Create uploads directory:
```bash
mkdir uploads
```

## Running the Application

### Start the Backend Server

```bash
cd backend
npm start
```

The API will be available at `http://localhost:3000/api`

### Start the Mobile App

**For Android:**
```bash
npm run android
```

**For iOS:**
```bash
npm run ios
```

**Start Metro bundler separately (if needed):**
```bash
npm start
```

## Project Structure

```
analyser/
├── src/
│   ├── screens/           # App screens
│   │   ├── DashboardScreen.js
│   │   ├── LocationScreen.js
│   │   ├── SleepScreen.js
│   │   ├── PhotoScreen.js
│   │   ├── SpeechScreen.js
│   │   └── SettingsScreen.js
│   └── services/          # API and utility services
│       └── api.js
├── backend/
│   ├── models/            # MongoDB schemas
│   │   ├── User.js
│   │   ├── LocationData.js
│   │   ├── SleepData.js
│   │   ├── PhotoData.js
│   │   └── SpeechData.js
│   ├── server.js          # Express server
│   └── package.json
├── android/               # Android native code
├── ios/                   # iOS native code
├── App.js                 # Main app component
├── index.js               # App entry point
└── package.json

```

## Permissions Required

### Android
- `ACCESS_FINE_LOCATION` - GPS location tracking
- `ACCESS_BACKGROUND_LOCATION` - Background location tracking
- `CAMERA` - Photo capture
- `RECORD_AUDIO` - Voice recording
- `READ_EXTERNAL_STORAGE` - Photo gallery access
- `WRITE_EXTERNAL_STORAGE` - Photo storage
- `INTERNET` - API communication

### iOS
- Location When In Use
- Location Always
- Camera
- Microphone
- Photo Library
- Speech Recognition

## API Endpoints

### User Management
- `POST /api/users/register` - Register new user

### Location Tracking
- `POST /api/locations` - Save location data
- `GET /api/locations/:userId` - Get user's location history

### Sleep Tracking
- `POST /api/sleep` - Save sleep session
- `GET /api/sleep/:userId` - Get user's sleep data

### Photos
- `POST /api/photos` - Upload photo
- `GET /api/photos/:userId` - Get user's photos

### Speech Analysis
- `POST /api/speech` - Save speech recording
- `GET /api/speech/:userId` - Get user's speech data

### Analytics
- `GET /api/analytics/:userId` - Get comprehensive analytics

## Privacy & Security

- **Local-First Storage:** All data is stored locally on the device by default
- **Optional Cloud Sync:** Users can enable cloud synchronization
- **Data Encryption:** Sensitive data is encrypted at rest
- **User Control:** Complete control over data collection and deletion
- **No Third-Party Sharing:** Data is never shared with third parties
- **Transparent Permissions:** Clear explanations for all permissions

## Features in Development

- [ ] Advanced sleep stage detection (REM, Deep, Light)
- [ ] AI-powered health insights and recommendations
- [ ] Integration with fitness wearables
- [ ] Social sharing and challenges
- [ ] Export data to CSV/PDF
- [ ] Cloud backup and sync
- [ ] Multi-language support
- [ ] Dark mode theme

## Troubleshooting

### Common Issues

**Metro bundler not starting:**
```bash
npm start -- --reset-cache
```

**Build errors on Android:**
```bash
cd android
./gradlew clean
cd ..
npm run android
```

**Pod install errors on iOS:**
```bash
cd ios
pod deintegrate
pod install
cd ..
```

**Location not working:**
- Ensure location permissions are granted
- Check that location services are enabled on the device
- For iOS simulator, use Debug > Location > Custom Location

**MongoDB connection error:**
- Ensure MongoDB is running
- Check the connection string in `.env`
- Verify network connectivity

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

## Acknowledgments

- React Native community
- Express.js team
- MongoDB team
- All open-source contributors

---

**Note:** This app is designed for personal health tracking and should not replace professional medical advice. Always consult with healthcare professionals for medical concerns.
