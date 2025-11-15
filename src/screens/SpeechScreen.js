import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Voice from '@react-native-voice/voice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { format } from 'date-fns';

const SpeechScreen = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [speechHistory, setSpeechHistory] = useState([]);
  const [recordingStartTime, setRecordingStartTime] = useState(null);
  const [recordingDuration, setRecordingDuration] = useState(0);

  useEffect(() => {
    loadSpeechHistory();

    Voice.onSpeechStart = onSpeechStart;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechError = onSpeechError;

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  useEffect(() => {
    let interval;
    if (isRecording && recordingStartTime) {
      interval = setInterval(() => {
        const duration = Math.floor((Date.now() - recordingStartTime) / 1000);
        setRecordingDuration(duration);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording, recordingStartTime]);

  const loadSpeechHistory = async () => {
    try {
      const history = await AsyncStorage.getItem('speechHistory');
      if (history) {
        setSpeechHistory(JSON.parse(history));
      }
    } catch (error) {
      console.error('Error loading speech history:', error);
    }
  };

  const saveSpeechRecord = async (record) => {
    try {
      const updatedHistory = [record, ...speechHistory].slice(0, 50);
      await AsyncStorage.setItem('speechHistory', JSON.stringify(updatedHistory));
      setSpeechHistory(updatedHistory);
    } catch (error) {
      console.error('Error saving speech record:', error);
    }
  };

  const onSpeechStart = (e) => {
    console.log('Speech started', e);
  };

  const onSpeechEnd = (e) => {
    console.log('Speech ended', e);
  };

  const onSpeechResults = (e) => {
    if (e.value && e.value.length > 0) {
      setRecognizedText(e.value[0]);
    }
  };

  const onSpeechError = (e) => {
    console.error('Speech error:', e);
    Alert.alert('Error', 'Speech recognition error. Please try again.');
    setIsRecording(false);
  };

  const startRecording = async () => {
    try {
      setRecognizedText('');
      setRecordingStartTime(Date.now());
      setRecordingDuration(0);
      await Voice.start('en-US');
      setIsRecording(true);
    } catch (error) {
      console.error('Start recording error:', error);
      Alert.alert('Error', 'Failed to start recording. Please check microphone permissions.');
    }
  };

  const stopRecording = async () => {
    try {
      await Voice.stop();
      setIsRecording(false);

      if (recognizedText) {
        const record = {
          text: recognizedText,
          timestamp: new Date().toISOString(),
          duration: recordingDuration,
          wordCount: recognizedText.split(' ').length,
          sentiment: analyzeSentiment(recognizedText),
        };
        saveSpeechRecord(record);
        Alert.alert('Success', 'Speech recorded and saved!');
      }

      setRecordingDuration(0);
    } catch (error) {
      console.error('Stop recording error:', error);
    }
  };

  const analyzeSentiment = (text) => {
    const positiveWords = ['good', 'great', 'excellent', 'happy', 'wonderful', 'amazing', 'love', 'excited'];
    const negativeWords = ['bad', 'terrible', 'sad', 'angry', 'hate', 'awful', 'disappointed', 'frustrated'];

    const lowerText = text.toLowerCase();
    let positiveCount = 0;
    let negativeCount = 0;

    positiveWords.forEach(word => {
      if (lowerText.includes(word)) positiveCount++;
    });

    negativeWords.forEach(word => {
      if (lowerText.includes(word)) negativeCount++;
    });

    if (positiveCount > negativeCount) return 'Positive';
    if (negativeCount > positiveCount) return 'Negative';
    return 'Neutral';
  };

  const getTotalWords = () => {
    return speechHistory.reduce((sum, record) => sum + record.wordCount, 0);
  };

  const getTotalDuration = () => {
    const totalSeconds = speechHistory.reduce((sum, record) => sum + record.duration, 0);
    return Math.floor(totalSeconds / 60);
  };

  const getSentimentStats = () => {
    const sentiments = speechHistory.reduce((acc, record) => {
      acc[record.sentiment] = (acc[record.sentiment] || 0) + 1;
      return acc;
    }, {});
    return sentiments;
  };

  const sentimentStats = getSentimentStats();

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Speech Analysis</Text>
      </View>

      <View style={styles.recordingCard}>
        {isRecording ? (
          <>
            <View style={styles.recordingIndicator}>
              <View style={styles.pulsingDot} />
              <Text style={styles.recordingText}>Recording...</Text>
            </View>
            <Text style={styles.durationText}>{formatDuration(recordingDuration)}</Text>
            {recognizedText ? (
              <View style={styles.liveTextContainer}>
                <Text style={styles.liveTextLabel}>Recognized:</Text>
                <Text style={styles.liveText}>{recognizedText}</Text>
              </View>
            ) : null}
            <TouchableOpacity style={styles.stopButton} onPress={stopRecording}>
              <Text style={styles.buttonText}>Stop Recording</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.recordingTitle}>Voice Recorder</Text>
            <Text style={styles.recordingSubtitle}>
              Track speech patterns and analyze sentiment
            </Text>
            <TouchableOpacity style={styles.recordButton} onPress={startRecording}>
              <Text style={styles.recordButtonEmoji}>🎤</Text>
              <Text style={styles.buttonText}>Start Recording</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{speechHistory.length}</Text>
          <Text style={styles.statLabel}>Recordings</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{getTotalWords()}</Text>
          <Text style={styles.statLabel}>Total Words</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{getTotalDuration()}m</Text>
          <Text style={styles.statLabel}>Total Time</Text>
        </View>
      </View>

      <View style={styles.sentimentContainer}>
        <Text style={styles.sectionTitle}>Sentiment Analysis</Text>
        <View style={styles.sentimentCard}>
          <View style={styles.sentimentRow}>
            <Text style={styles.sentimentEmoji}>😊</Text>
            <Text style={styles.sentimentLabel}>Positive</Text>
            <Text style={styles.sentimentValue}>{sentimentStats.Positive || 0}</Text>
          </View>
          <View style={styles.sentimentRow}>
            <Text style={styles.sentimentEmoji}>😐</Text>
            <Text style={styles.sentimentLabel}>Neutral</Text>
            <Text style={styles.sentimentValue}>{sentimentStats.Neutral || 0}</Text>
          </View>
          <View style={styles.sentimentRow}>
            <Text style={styles.sentimentEmoji}>😞</Text>
            <Text style={styles.sentimentLabel}>Negative</Text>
            <Text style={styles.sentimentValue}>{sentimentStats.Negative || 0}</Text>
          </View>
        </View>
      </View>

      <View style={styles.historyContainer}>
        <Text style={styles.sectionTitle}>Recording History</Text>
        {speechHistory.length === 0 ? (
          <Text style={styles.noData}>No recordings yet. Start speaking!</Text>
        ) : (
          speechHistory.map((record, index) => (
            <View key={index} style={styles.historyItem}>
              <View style={styles.historyHeader}>
                <Text style={styles.historyDate}>
                  {format(new Date(record.timestamp), 'MMM d, h:mm a')}
                </Text>
                <View
                  style={[
                    styles.sentimentBadge,
                    record.sentiment === 'Positive' && styles.sentimentPositive,
                    record.sentiment === 'Neutral' && styles.sentimentNeutral,
                    record.sentiment === 'Negative' && styles.sentimentNegative,
                  ]}
                >
                  <Text style={styles.sentimentBadgeText}>{record.sentiment}</Text>
                </View>
              </View>
              <Text style={styles.historyText} numberOfLines={3}>
                {record.text}
              </Text>
              <View style={styles.historyMeta}>
                <Text style={styles.metaText}>
                  {record.wordCount} words • {formatDuration(record.duration)}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.insightsContainer}>
        <Text style={styles.sectionTitle}>Speech Insights</Text>
        <View style={styles.insightCard}>
          <Text style={styles.insightEmoji}>🗣️</Text>
          <Text style={styles.insightText}>
            Track changes in speaking patterns that may indicate stress or mood shifts
          </Text>
        </View>
        <View style={styles.insightCard}>
          <Text style={styles.insightEmoji}>📈</Text>
          <Text style={styles.insightText}>
            Monitor verbal productivity and communication frequency
          </Text>
        </View>
        <View style={styles.insightCard}>
          <Text style={styles.insightEmoji}>🧠</Text>
          <Text style={styles.insightText}>
            Sentiment analysis helps identify emotional patterns over time
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#007AFF',
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  recordingCard: {
    backgroundColor: '#ffffff',
    margin: 15,
    padding: 25,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recordingTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  recordingSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  recordButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
  },
  recordButtonEmoji: {
    fontSize: 24,
    marginRight: 10,
  },
  stopButton: {
    backgroundColor: '#FF9500',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
    marginTop: 15,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  pulsingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF3B30',
    marginRight: 10,
  },
  recordingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FF3B30',
  },
  durationText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 10,
    fontFamily: 'monospace',
  },
  liveTextContainer: {
    width: '100%',
    padding: 15,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginBottom: 15,
  },
  liveTextLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  liveText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderRadius: 12,
    width: '31%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF3B30',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
  },
  sentimentContainer: {
    margin: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  sentimentCard: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sentimentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sentimentEmoji: {
    fontSize: 24,
    marginRight: 15,
  },
  sentimentLabel: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  sentimentValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  historyContainer: {
    margin: 15,
  },
  noData: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 20,
  },
  historyItem: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  historyDate: {
    fontSize: 12,
    color: '#666',
  },
  sentimentBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sentimentPositive: {
    backgroundColor: '#E8F5E9',
  },
  sentimentNeutral: {
    backgroundColor: '#F5F5F5',
  },
  sentimentNegative: {
    backgroundColor: '#FFEBEE',
  },
  sentimentBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  historyText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 8,
  },
  historyMeta: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 8,
  },
  metaText: {
    fontSize: 12,
    color: '#999',
  },
  insightsContainer: {
    margin: 15,
    marginBottom: 30,
  },
  insightCard: {
    backgroundColor: '#ffffff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  insightEmoji: {
    fontSize: 24,
    marginRight: 15,
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
});

export default SpeechScreen;
