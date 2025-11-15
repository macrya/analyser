import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet } from 'react-native';

// Import screens
import DashboardScreen from './src/screens/DashboardScreen';
import LocationScreen from './src/screens/LocationScreen';
import SleepScreen from './src/screens/SleepScreen';
import PhotoScreen from './src/screens/PhotoScreen';
import SpeechScreen from './src/screens/SpeechScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: 'gray',
          tabBarStyle: styles.tabBar,
        }}
      >
        <Tab.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{
            tabBarLabel: 'Dashboard',
          }}
        />
        <Tab.Screen
          name="Location"
          component={LocationScreen}
          options={{
            tabBarLabel: 'Location',
          }}
        />
        <Tab.Screen
          name="Sleep"
          component={SleepScreen}
          options={{
            tabBarLabel: 'Sleep',
          }}
        />
        <Tab.Screen
          name="Photos"
          component={PhotoScreen}
          options={{
            tabBarLabel: 'Photos',
          }}
        />
        <Tab.Screen
          name="Speech"
          component={SpeechScreen}
          options={{
            tabBarLabel: 'Speech',
          }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            tabBarLabel: 'Settings',
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 60,
    paddingBottom: 8,
    paddingTop: 8,
  },
});
