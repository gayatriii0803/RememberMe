import * as Device from 'expo-device';
import { Alert, Platform, StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedIcon } from '@/components/animated-icon';
import { HintRow } from '@/components/hint-row';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WebBadge } from '@/components/web-badge';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';

import { StatusBar } from 'expo-status-bar';
import GameScreen from '@/components/ui/GameScreen';
import HomeScreenTab from '@/components/ui/HomeScreenTab';
import MyDayScreenTab from '@/components/ui/MyDayScreenTab';
import MemoriesScreenTab from '@/components/ui/MemoriesScreenTab';
import { router } from 'expo-router';
import { signOut } from 'firebase/auth';
import { auth } from '../../libs/firebase';
import { useProfile } from '@/components/Session';
import CaregiverDashboard from './../components/CaregiverDashboard';

console.log("Appp started");


function getDevMenuHint() {
  if (Platform.OS === 'web') {
    return <ThemedText type="small">use browser devtools</ThemedText>;
  }
  if (Device.isDevice) {
    return (
      <ThemedText type="small">
        shake device or press <ThemedText type="code">m</ThemedText> in terminal
      </ThemedText>
    );
  }
  const shortcut = Platform.OS === 'android' ? 'cmd+m (or ctrl+m)' : 'cmd+d';
  return (
    <ThemedText type="small">
      press <ThemedText type="code">{shortcut}</ThemedText>
    </ThemedText>
  );
}

export default function HomeScreen() {
  const profile = useProfile();
  if (profile?.role === 'caregiver') return <CaregiverDashboard />;

  return (
    <SafeAreaProvider style={styles.safeArea}>
      <StatusBar style="dark" />
      <HomeScreenTab
        patientName={profile?.username ?? 'John Doe'} 
  onPlayMemoryGame={() => router.navigate('/game')}
  onOpenMyDay={() => router.navigate('/my-day')}
  onOpenMemories={() => router.navigate('/memories')}
  onLogout={() =>
  Alert.alert('Log out?', 'You will need to log in again.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Log out', style: 'destructive', onPress: () => signOut(auth) },
  ])
}
/>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  heroSection: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  title: {
    textAlign: 'center',
  },
  code: {
    textTransform: 'uppercase',
  },
  stepContainer: {
    gap: Spacing.three,
    alignSelf: 'stretch',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.four,
    borderRadius: Spacing.four,
  },
});
