import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { ProfileContext } from '@/components/Session';
import { UserProfile } from '@/components/Types';
import LoginScreen from '@/components/ui/LoginScreen';
import RegisterScreen from '@/components/ui/RegistrationScreen';
import { auth, db } from '../../libs/firebase';

const TAB_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  index: 'home',
  game: 'game-controller',
  'my-day': 'calendar',
  memories: 'images',
  'patient-profile': 'person',
  progress: 'stats-chart',
  reminders: 'alarm',
};

export default function RootLayout() {
  // All hooks at the top level, before any return
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        setUser(u);
        setReady(true);
      }),
    []
  );

  // onSnapshot, not getDoc: after register, auth fires before the profile doc is written
  useEffect(() => {
    if (!user) {
      setProfile(null);
      setProfileLoaded(false);
      return;
    }
    setProfileLoaded(false);
    return onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        console.log('Profile snapshot, exists:', snap.exists());
        setProfile(snap.exists() ? (snap.data() as UserProfile) : null);
        setProfileLoaded(true);
      },
      (e) => {
        console.log('Profile listener error:', e.code, e.message);
        setProfileLoaded(true); // fall back to patient tabs instead of spinning
      }
    );
  }, [user]);

  if (!ready || (user && !profileLoaded)) {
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

  const role = profile?.role ?? 'patient';
  const isCaregiver = role === 'caregiver';
  const showFor = (caregiverTab: boolean) => (caregiverTab === isCaregiver ? {} : { href: null });

  return (
    <ProfileContext.Provider value={profile}>
      <Tabs
        key={role}
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: '#2563eb',
          tabBarInactiveTintColor: '#64748b',
          tabBarLabelStyle: { fontSize: 14, fontWeight: 'bold' },
          tabBarIcon: ({ color }) => (
            <Ionicons
              name={route.name === 'index' && isCaregiver ? 'grid' : TAB_ICONS[route.name] ?? 'ellipse'}
              size={28}
              
            />
          ),
        })}
      >
        <Tabs.Screen name="index" options={{ title: isCaregiver ? 'Dashboard' : 'Home' }} />
        {/* patient tabs */}
        <Tabs.Screen name="game" options={{ title: 'Game', ...showFor(false) }} />
        <Tabs.Screen name="my-day" options={{ title: 'My Day', ...showFor(false) }} />
        <Tabs.Screen name="memories" options={{ title: 'Memories', ...showFor(false) }} />
        {/* caregiver tabs */}
        <Tabs.Screen name="patient-profile" options={{ title: 'Patient', ...showFor(true) }} />
        <Tabs.Screen name="progress" options={{ title: 'Progress', ...showFor(true) }} />
        <Tabs.Screen name="reminders" options={{ title: 'Reminders', ...showFor(true) }} />
      </Tabs>
    </ProfileContext.Provider>
  );
}