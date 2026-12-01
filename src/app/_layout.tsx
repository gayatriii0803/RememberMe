import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { onAuthStateChanged, User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import LoginScreen from '@/components/ui/LoginScreen';
import { auth } from '../../libs/firebase';
import RegisterScreen from './../components/ui/RegistrationScreen';

const TAB_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: 'home',
  game: 'game-controller',
  'my-day': 'calendar',
  memories: 'images',
};

export default function RootLayout() {
  // All hooks at the top level, never inside useEffect
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        setUser(u);
        setReady(true);
      }),
    []
  );

  if (!ready) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: '#eff6ff' }}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!user) {
    return showRegister ? (
      <RegisterScreen onRegistered={() => {}} onGoToLogin={() => setShowRegister(false)} />
    ) : (
      <LoginScreen onGoToRegister={() => setShowRegister(true)} />
    );
  }

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#64748b',
        tabBarLabelStyle: { fontSize: 14, fontWeight: 'bold' },
        tabBarIcon: ({ color }) => (
          <Ionicons name={TAB_ICONS[route.name] ?? 'ellipse'} size={28}  />
        ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="game" options={{ title: 'Game' }} />
      <Tabs.Screen name="my-day" options={{ title: 'My Day' }} />
      <Tabs.Screen name="memories" options={{ title: 'Memories' }} />
    </Tabs>
  );
}