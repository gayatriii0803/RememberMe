import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { PATIENT } from './CaregiverData';
import { formatReminderTime } from './Reminders';
import { MEMORIES } from './ui/Memories';
import { INITIAL_ROUTINE } from './ui/Routine';

function Row({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={24} color="#2563eb" />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function PatientProfileScreen() {
  const family = MEMORIES.filter((m) => m.category === 'family');
  const routine = [...INITIAL_ROUTINE].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{PATIENT.name.charAt(0)}</Text></View>
          <Text style={styles.name}>{PATIENT.name}</Text>
          <Text style={styles.sub}>{PATIENT.age} years</Text>
        </View>

        <Text style={styles.section}>Details</Text>
        <View style={styles.card}>
          <Row icon="water" label="Blood group" value={PATIENT.bloodGroup} />
          <Row icon="call" label="Emergency contact" value={PATIENT.emergencyContact} />
          <Row icon="document-text" label="Notes" value={PATIENT.notes} />
        </View>

        <Text style={styles.section}>Family</Text>
        <View style={styles.card}>
          {family.map((m) => (
            <View key={m.id} style={styles.row}>
              <Text style={{ fontSize: 30 }}>{m.emoji}</Text>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.rowValue}>{m.title}</Text>
                <Text style={styles.rowLabel}>{m.subtitle}</Text>
              </View>
            </View>
          ))}
        </View>

        <Text style={styles.section}>Daily routine</Text>
        <View style={styles.card}>
          {routine.map((a) => (
            <View key={a.id} style={styles.row}>
              <Ionicons name={a.icon as keyof typeof Ionicons.glyphMap} size={24} color="#2563eb" />
              <Text style={styles.time}>{formatReminderTime(a.time)}</Text>
              <Text style={[styles.rowValue, { flex: 1 }]}>{a.title}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#eff6ff' },
  container: { padding: 16, paddingBottom: 40 },
  header: { alignItems: 'center', marginVertical: 12 },
  avatar: { width: 110, height: 110, borderRadius: 55, backgroundColor: '#bfdbfe', borderWidth: 4, borderColor: '#2563eb', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 48, fontWeight: 'bold', color: '#1e3a8a' },
  name: { fontSize: 30, fontWeight: 'bold', color: '#1e3a8a', marginTop: 10 },
  sub: { fontSize: 18, color: '#475569' },
  section: { fontSize: 22, fontWeight: 'bold', color: '#1e3a8a', marginTop: 20, marginBottom: 8 },
  card: { backgroundColor: '#ffffff', borderRadius: 16, paddingHorizontal: 14, borderWidth: 2, borderColor: '#bfdbfe' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  rowLabel: { fontSize: 14, color: '#64748b' },
  rowValue: { fontSize: 18, fontWeight: '600', color: '#1e293b' },
  time: { fontSize: 16, color: '#475569', width: 90, marginLeft: 12 },
});