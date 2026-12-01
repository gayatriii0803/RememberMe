import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { signOut } from 'firebase/auth';
import { auth } from '../../libs/firebase';
import { useProfile } from '@/components/Session';
import { GAME_HISTORY, PATIENT } from './CaregiverData'
import { formatReminderTime, getNextReminder } from './Reminders';
import { INITIAL_ROUTINE } from './ui/Routine';

function Stat({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={28} color="#2563eb" />
      <Text style={styles.statValue} numberOfLines={2}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function CaregiverDashboard() {
  const profile = useProfile();
  const next = getNextReminder(new Date());
  const avgMoves = GAME_HISTORY.length
    ? Math.round(GAME_HISTORY.reduce((s, g) => s + g.moves, 0) / GAME_HISTORY.length)
    : 0;

  const logout = () =>
    Alert.alert('Log out?', 'You will need to log in again.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => signOut(auth) },
    ]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.hello}>Hello, {profile?.username}</Text>
            <View style={styles.badge}><Text style={styles.badgeText}>CAREGIVER</Text></View>
          </View>
          <Pressable onPress={logout} style={styles.iconBtn} accessibilityRole="button" accessibilityLabel="Log out">
            <Ionicons name="log-out-outline" size={28} color="#64748b" />
          </Pressable>
        </View>

        <Pressable style={styles.patientCard} onPress={() => router.navigate('/patient-profile')}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{PATIENT.name.charAt(0)}</Text></View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.cardLabel}>YOUR PATIENT</Text>
            <Text style={styles.patientName}>{PATIENT.name}</Text>
            <Text style={styles.patientSub}>{PATIENT.age} years</Text>
          </View>
          <Ionicons name="chevron-forward" size={28} color="#2563eb" />
        </Pressable>

        <Text style={styles.section}>Today</Text>
        <View style={styles.grid}>
          <Stat icon="alarm" label="Next reminder"
            value={next ? `${formatReminderTime(next.time)} · ${next.title}` : 'None left'} />
          <Stat icon="calendar" label="Routine items" value={String(INITIAL_ROUTINE.length)} />
          <Stat icon="game-controller" label="Games played" value={String(GAME_HISTORY.length)} />
          <Stat icon="trending-up" label="Avg. moves" value={String(avgMoves)} />
        </View>

        <Text style={styles.section}>Quick actions</Text>
        <Pressable style={styles.action} onPress={() => router.navigate('/reminders')}>
          <Ionicons name="add-circle" size={28} color="#ffffff" />
          <Text style={styles.actionText}>Manage reminders</Text>
        </Pressable>
        <Pressable style={[styles.action, styles.actionAlt]} onPress={() => router.navigate('/progress')}>
          <Ionicons name="stats-chart" size={26} color="#2563eb" />
          <Text style={[styles.actionText, { color: '#2563eb' }]}>View progress</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#eff6ff' },
  container: { padding: 16, paddingBottom: 40 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 },
  hello: { fontSize: 30, fontWeight: 'bold', color: '#1e3a8a' },
  badge: { alignSelf: 'flex-start', backgroundColor: '#dbeafe', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, marginTop: 6 },
  badgeText: { fontSize: 13, fontWeight: 'bold', color: '#2563eb' },
  iconBtn: { padding: 8 },
  patientCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff',
    borderRadius: 20, padding: 16, borderWidth: 3, borderColor: '#2563eb',
  },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#bfdbfe', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 30, fontWeight: 'bold', color: '#1e3a8a' },
  cardLabel: { fontSize: 13, fontWeight: 'bold', color: '#2563eb' },
  patientName: { fontSize: 24, fontWeight: 'bold', color: '#1e3a8a' },
  patientSub: { fontSize: 16, color: '#475569' },
  section: { fontSize: 22, fontWeight: 'bold', color: '#1e3a8a', marginTop: 24, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  stat: {
    width: '48%', backgroundColor: '#ffffff', borderRadius: 16, padding: 14, marginBottom: 12,
    borderWidth: 2, borderColor: '#bfdbfe',
  },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#1e3a8a', marginTop: 6 },
  statLabel: { fontSize: 14, color: '#475569', marginTop: 2 },
  action: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#2563eb', borderRadius: 16, paddingVertical: 16, marginBottom: 12,
  },
  actionAlt: { backgroundColor: '#ffffff', borderWidth: 2, borderColor: '#2563eb' },
  actionText: { fontSize: 20, fontWeight: 'bold', color: '#ffffff', marginLeft: 8 },
});