import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { format, differenceInMinutes } from 'date-fns';
import { BarChart } from 'react-native-chart-kit';
import { Dimensions } from 'react-native';

const SleepScreen = () => {
  const [isTracking, setIsTracking] = useState(false);
  const [sleepStartTime, setSleepStartTime] = useState(null);
  const [sleepHistory, setSleepHistory] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);

  useEffect(() => {
    loadSleepData();
    checkOngoingSession();
  }, []);

  const loadSleepData = async () => {
    try {
      const history = await AsyncStorage.getItem('sleepHistory');
      if (history) {
        setSleepHistory(JSON.parse(history));
      }
    } catch (error) {
      console.error('Error loading sleep data:', error);
    }
  };

  const checkOngoingSession = async () => {
    try {
      const ongoingSession = await AsyncStorage.getItem('currentSleepSession');
      if (ongoingSession) {
        const session = JSON.parse(ongoingSession);
        setSleepStartTime(new Date(session.startTime));
        setIsTracking(true);
      }
    } catch (error) {
      console.error('Error checking ongoing session:', error);
    }
  };

  const startSleepTracking = async () => {
    const startTime = new Date();
    setSleepStartTime(startTime);
    setIsTracking(true);

    const session = {
      startTime: startTime.toISOString(),
    };

    try {
      await AsyncStorage.setItem('currentSleepSession', JSON.stringify(session));
      Alert.alert('Sleep Tracking Started', 'Sleep well! Tap "Wake Up" when you rise.');
    } catch (error) {
      console.error('Error starting sleep tracking:', error);
    }
  };

  const endSleepTracking = async () => {
    if (!sleepStartTime) return;

    const endTime = new Date();
    const durationMinutes = differenceInMinutes(endTime, sleepStartTime);
    const durationHours = (durationMinutes / 60).toFixed(1);

    const sleepSession = {
      startTime: sleepStartTime.toISOString(),
      endTime: endTime.toISOString(),
      durationMinutes,
      durationHours: parseFloat(durationHours),
      date: format(endTime, 'yyyy-MM-dd'),
      quality: calculateSleepQuality(durationMinutes),
    };

    const updatedHistory = [sleepSession, ...sleepHistory].slice(0, 30);

    try {
      await AsyncStorage.setItem('sleepHistory', JSON.stringify(updatedHistory));
      await AsyncStorage.removeItem('currentSleepSession');
      setSleepHistory(updatedHistory);
      setIsTracking(false);
      setSleepStartTime(null);

      Alert.alert(
        'Sleep Session Complete',
        `You slept for ${durationHours} hours.\nQuality: ${sleepSession.quality}`
      );
    } catch (error) {
      console.error('Error ending sleep tracking:', error);
    }
  };

  const calculateSleepQuality = (minutes) => {
    const hours = minutes / 60;
    if (hours >= 7 && hours <= 9) return 'Excellent';
    if (hours >= 6 && hours < 7) return 'Good';
    if (hours >= 5 && hours < 6) return 'Fair';
    return 'Poor';
  };

  const getAverageSleep = () => {
    if (sleepHistory.length === 0) return 0;
    const total = sleepHistory.reduce((sum, session) => sum + session.durationHours, 0);
    return (total / sleepHistory.length).toFixed(1);
  };

  const getChartData = () => {
    const recentSleep = sleepHistory.slice(0, 7).reverse();
    return {
      labels: recentSleep.map((session) => format(new Date(session.date), 'EEE')),
      datasets: [
        {
          data: recentSleep.length > 0 ? recentSleep.map((s) => s.durationHours) : [0],
        },
      ],
    };
  };

  const screenWidth = Dimensions.get('window').width;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Sleep Tracking</Text>
      </View>

      <View style={styles.trackingCard}>
        {isTracking ? (
          <>
            <Text style={styles.trackingTitle}>Currently Sleeping...</Text>
            <Text style={styles.trackingTime}>
              Started: {sleepStartTime && format(sleepStartTime, 'h:mm a')}
            </Text>
            <TouchableOpacity style={styles.wakeButton} onPress={endSleepTracking}>
              <Text style={styles.buttonText}>Wake Up</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.trackingTitle}>Ready to Sleep?</Text>
            <Text style={styles.trackingSubtitle}>
              Track your sleep duration and quality
            </Text>
            <TouchableOpacity style={styles.sleepButton} onPress={startSleepTracking}>
              <Text style={styles.buttonText}>Start Sleep Tracking</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{getAverageSleep()}h</Text>
          <Text style={styles.statLabel}>Average Sleep</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{sleepHistory.length}</Text>
          <Text style={styles.statLabel}>Sessions Tracked</Text>
        </View>
      </View>

      {sleepHistory.length > 0 && (
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Sleep Pattern (Last 7 Days)</Text>
          <BarChart
            data={getChartData()}
            width={screenWidth - 40}
            height={220}
            yAxisLabel=""
            yAxisSuffix="h"
            chartConfig={{
              backgroundColor: '#ffffff',
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#ffffff',
              decimalPlaces: 1,
              color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: {
                borderRadius: 16,
              },
            }}
            style={styles.chart}
          />
        </View>
      )}

      <View style={styles.historyContainer}>
        <Text style={styles.sectionTitle}>Sleep History</Text>
        {sleepHistory.length === 0 ? (
          <Text style={styles.noData}>No sleep data yet. Start tracking!</Text>
        ) : (
          sleepHistory.map((session, index) => (
            <View key={index} style={styles.historyItem}>
              <View style={styles.historyIcon}>
                <Text style={styles.historyIconText}>😴</Text>
              </View>
              <View style={styles.historyDetails}>
                <Text style={styles.historyDate}>
                  {format(new Date(session.date), 'MMM d, yyyy')}
                </Text>
                <Text style={styles.historyTime}>
                  {format(new Date(session.startTime), 'h:mm a')} -{' '}
                  {format(new Date(session.endTime), 'h:mm a')}
                </Text>
              </View>
              <View style={styles.historyRight}>
                <Text style={styles.historyDuration}>
                  {session.durationHours}h
                </Text>
                <Text
                  style={[
                    styles.historyQuality,
                    session.quality === 'Excellent' && styles.qualityExcellent,
                    session.quality === 'Good' && styles.qualityGood,
                    session.quality === 'Fair' && styles.qualityFair,
                    session.quality === 'Poor' && styles.qualityPoor,
                  ]}
                >
                  {session.quality}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.tipsContainer}>
        <Text style={styles.sectionTitle}>Sleep Tips</Text>
        <View style={styles.tipCard}>
          <Text style={styles.tipEmoji}>💡</Text>
          <Text style={styles.tipText}>
            Aim for 7-9 hours of sleep per night for optimal health
          </Text>
        </View>
        <View style={styles.tipCard}>
          <Text style={styles.tipEmoji}>🌙</Text>
          <Text style={styles.tipText}>
            Keep a consistent sleep schedule, even on weekends
          </Text>
        </View>
        <View style={styles.tipCard}>
          <Text style={styles.tipEmoji}>📱</Text>
          <Text style={styles.tipText}>
            Avoid screens at least 1 hour before bedtime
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
  trackingCard: {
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
  trackingTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  trackingSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  trackingTime: {
    fontSize: 16,
    color: '#007AFF',
    marginBottom: 20,
  },
  sleepButton: {
    backgroundColor: '#5856D6',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
  },
  wakeButton: {
    backgroundColor: '#FF9500',
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
    width: '48%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#5856D6',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  chartContainer: {
    backgroundColor: '#ffffff',
    margin: 15,
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  chart: {
    borderRadius: 16,
  },
  historyContainer: {
    margin: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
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
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  historyIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  historyIconText: {
    fontSize: 24,
  },
  historyDetails: {
    flex: 1,
  },
  historyDate: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  historyTime: {
    fontSize: 12,
    color: '#666',
    marginTop: 3,
  },
  historyRight: {
    alignItems: 'flex-end',
  },
  historyDuration: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#5856D6',
  },
  historyQuality: {
    fontSize: 12,
    marginTop: 3,
    fontWeight: '600',
  },
  qualityExcellent: {
    color: '#34C759',
  },
  qualityGood: {
    color: '#007AFF',
  },
  qualityFair: {
    color: '#FF9500',
  },
  qualityPoor: {
    color: '#FF3B30',
  },
  tipsContainer: {
    margin: 15,
    marginBottom: 30,
  },
  tipCard: {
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
  tipEmoji: {
    fontSize: 24,
    marginRight: 15,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
});

export default SleepScreen;
