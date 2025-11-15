import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { format } from 'date-fns';

const DashboardScreen = () => {
  const [healthData, setHealthData] = useState({
    sleepHours: 7.5,
    steps: 8543,
    locationsVisited: 5,
    photosToday: 12,
    speechMinutes: 45,
  });

  const [weeklyData, setWeeklyData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        data: [6.5, 7, 7.5, 6, 8, 7.5, 7],
        color: (opacity = 1) => `rgba(134, 65, 244, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  });

  const screenWidth = Dimensions.get('window').width;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Health & Productivity Dashboard</Text>
        <Text style={styles.date}>{format(new Date(), 'EEEE, MMMM d, yyyy')}</Text>
      </View>

      {/* Summary Cards */}
      <View style={styles.cardsContainer}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sleep</Text>
          <Text style={styles.cardValue}>{healthData.sleepHours}h</Text>
          <Text style={styles.cardLabel}>Last night</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Steps</Text>
          <Text style={styles.cardValue}>{healthData.steps.toLocaleString()}</Text>
          <Text style={styles.cardLabel}>Today</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Locations</Text>
          <Text style={styles.cardValue}>{healthData.locationsVisited}</Text>
          <Text style={styles.cardLabel}>Visited today</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Photos</Text>
          <Text style={styles.cardValue}>{healthData.photosToday}</Text>
          <Text style={styles.cardLabel}>Captured today</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Speech</Text>
          <Text style={styles.cardValue}>{healthData.speechMinutes}m</Text>
          <Text style={styles.cardLabel}>Recorded today</Text>
        </View>
      </View>

      {/* Sleep Trend Chart */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Sleep Pattern (Weekly)</Text>
        <LineChart
          data={weeklyData}
          width={screenWidth - 40}
          height={220}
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
            propsForDots: {
              r: '6',
              strokeWidth: '2',
              stroke: '#007AFF',
            },
          }}
          bezier
          style={styles.chart}
        />
      </View>

      {/* Health Insights */}
      <View style={styles.insightsContainer}>
        <Text style={styles.sectionTitle}>Today's Insights</Text>
        <View style={styles.insightCard}>
          <Text style={styles.insightEmoji}>😴</Text>
          <Text style={styles.insightText}>
            You slept 7.5 hours last night - great job maintaining consistency!
          </Text>
        </View>
        <View style={styles.insightCard}>
          <Text style={styles.insightEmoji}>🚶</Text>
          <Text style={styles.insightText}>
            You've reached 85% of your daily step goal. Keep moving!
          </Text>
        </View>
        <View style={styles.insightCard}>
          <Text style={styles.insightEmoji}>📍</Text>
          <Text style={styles.insightText}>
            You visited 5 different locations today, showing good activity levels.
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
    marginBottom: 5,
  },
  date: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
  },
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 10,
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    width: '48%',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  cardValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 5,
  },
  cardLabel: {
    fontSize: 12,
    color: '#999',
  },
  chartContainer: {
    backgroundColor: '#ffffff',
    margin: 10,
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
  insightsContainer: {
    margin: 10,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    paddingLeft: 5,
  },
  insightCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  insightEmoji: {
    fontSize: 30,
    marginRight: 15,
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
});

export default DashboardScreen;
