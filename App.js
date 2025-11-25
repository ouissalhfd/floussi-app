import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { onAuthStateChanged } from 'firebase/auth';
import { Home, PieChart, Settings, Plus, User } from 'lucide-react-native';
import { View, ActivityIndicator, Platform } from 'react-native';

import { auth } from './src/config/firebase';
import { BudgetProvider } from './src/context/BudgetContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { COLORS } from './src/constants/theme';

import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import AddScreen from './src/screens/AddScreen';
import StatsScreen from './src/screens/StatsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import * as Notifications from 'expo-notifications'; // <--- AJOUTE CET IMPORT

// --- CONFIGURATION DES NOTIFICATIONS ---
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function AppTabs() {
  const { theme } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { 
          // --- STYLE CLASSIQUE (Collé en bas) ---
          backgroundColor: theme.card, 
          borderTopWidth: 0,
          elevation: 10, // Ombre légère vers le haut
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          height: Platform.OS === 'ios' ? 85 : 60, // Hauteur standard
          paddingBottom: Platform.OS === 'ios' ? 25 : 5, // Marge interne
          paddingTop: 5,
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: '#9ca3af',
        tabBarLabelStyle: { fontWeight: '600', fontSize: 10, marginBottom: 5 }
      }}
    >
      <Tab.Screen 
        name="Accueil" 
        component={HomeScreen} 
        options={{ tabBarIcon: ({ color }) => <Home color={color} size={24} /> }} 
      />
      
      <Tab.Screen 
        name="Stats" 
        component={StatsScreen} 
        options={{ tabBarIcon: ({ color }) => <PieChart color={color} size={24} /> }} 
      />
      
      <Tab.Screen 
        name="AjoutTab" 
        component={AddScreen} 
        listeners={({ navigation }) => ({ tabPress: (e) => { e.preventDefault(); navigation.navigate('Ajout'); } })} 
        options={{ 
          tabBarIcon: () => (
            <View style={{ 
              backgroundColor: COLORS.secondary, // Rouge
              width: 50, height: 50, borderRadius: 25, 
              justifyContent: 'center', alignItems: 'center', 
              marginBottom: 20, // Légèrement relevé pour le style
              elevation: 5, shadowColor: COLORS.secondary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 3
            }}>
              <Plus color="#fff" size={28} strokeWidth={3} />
            </View>
          ), 
          tabBarLabel: '' 
        }} 
      />
      
      <Tab.Screen 
        name="Réglages" 
        component={SettingsScreen} 
        options={{ tabBarIcon: ({ color }) => <Settings color={color} size={24} /> }} 
      />

      <Tab.Screen 
        name="Profil" 
        component={ProfileScreen} 
        options={{ tabBarIcon: ({ color }) => <User color={color} size={24} /> }} 
      />
    </Tab.Navigator>
  );
}

function MainNavigation() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => { setUser(u); setLoading(false); });
    return unsub;
  }, []);

  if (loading) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" color={COLORS.primary} /></View>;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          <Stack.Screen name="MainTabs" component={AppTabs} />
          <Stack.Screen name="Ajout" component={AddScreen} options={{ presentation: 'modal', headerShown: true, title: 'Nouvelle Opération' }} />
        </>
      ) : (
        <Stack.Screen name="Auth" component={AuthScreen} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BudgetProvider>
        <NavigationContainer>
          <MainNavigation />
        </NavigationContainer>
      </BudgetProvider>
    </ThemeProvider>
  );
}