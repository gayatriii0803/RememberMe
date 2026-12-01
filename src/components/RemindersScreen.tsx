import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Reminder } from './Types';
import { REMINDERS, formatReminderTime } from './Reminders';
import { Field } from '@/components/ui/RegistrationScreen';

const TIME_RE = /^([01]?\d|2[0-3]):[0-5]\d$/;
const ICONS: (keyof typeof Ionicons.glyphMap)[] = ['medkit', 'water', 'calendar', 'restaurant', 'walk'];

export default function RemindersScreen() {
  // Local only for now — patient Home still reads the REMINDERS constant
  const [reminders, setReminders] = useState<Reminder[]>(REMINDERS);
  const [time, setTime] = useState('');
  const [title, setTitle] = useState('');
  const [icon, setIcon] = useState<string>(ICONS[0]);
  const [error, setError] = useState('');

  const add = () => {
    const t = title.trim();
    if (!TIME_RE.test(time)) return setError('Time must be 24h HH:MM, e.g. 08:30 or 18:00');
    if (!t) return setError('Please enter what the reminder is for.');
    setError('');
    const padded = time.padStart(5, '0'); // "8:30" -> "08:30" so sorting works
    setReminders((prev) =>
      [...prev, { id: Date.now(), time: padded, title: t, icon }].sort((a, b) => a.time.localeCompare(b.time))
    );
    setTime('');
    setTitle('');
  };

  const remove = (r: Reminder) =>
    Alert.alert('Delete reminder?', `${formatReminderTime(r.time)} · ${r.title}`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => setReminders((p) => p.filter((x) => x.id !== r.id)) },
    ]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Reminders</Text>

          <View style={styles.form}>
            <Field label="Time (24h)" value={time} onChangeText={setTime}
              keyboardType="numbers-and-punctuation" maxLength={5} placeholder="e.g. 08:30" />
            <Field label="Reminder" value={title} onChangeText={setTitle} placeholder="e.g. Take morning medicine" />

            <View style={styles.iconRow}>
              {ICONS.map((i) => (
                <Pressable key={i} onPress={() => setIcon(i)}
                  style={[styles.iconChip, icon === i && styles.iconChipActive]}
                  accessibilityRole="radio" accessibilityState={{ selected: icon === i }}>
                  <Ionicons name={i} size={24} color={icon === i ? '#ffffff' : '#2563eb'} />
                </Pressable>
              ))}
            </View>

            {!!error && <Text style={styles.error}>{error}</Text>}
            <Pressable style={({ pressed }) => [styles.addBtn, pressed && { backgroundColor: '#1d4ed8' }]} onPress={add}>
              <Ionicons name="add-circle" size={26} color="#ffffff" />
              <Text style={styles.addText}>Add reminder</Text>
            </Pressable>
          </View>

          {reminders.map((r) => (
            <View key={r.id} style={styles.row}>
              <Ionicons name={r.icon as keyof typeof Ionicons.glyphMap} size={28} color="#b45309" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.rowTime}>{formatReminderTime(r.time)}</Text>
                <Text style={styles.rowTitle}>{r.title}</Text>
              </View>
              <Pressable onPress={() => remove(r)} style={{ padding: 8 }}
                accessibilityRole="button" accessibilityLabel={`Delete ${r.title}`}>
                <Ionicons name="trash-outline" size={26} color="#b91c1c" />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#eff6ff' },
  container: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 34, fontWeight: 'bold', color: '#1e3a8a', marginBottom: 12 },
  form: { backgroundColor: '#ffffff', borderRadius: 16, padding: 14, marginBottom: 20, borderWidth: 2, borderColor: '#bfdbfe' },
  iconRow: { flexDirection: 'row', marginBottom: 12 },
  iconChip: { padding: 10, borderRadius: 12, borderWidth: 2, borderColor: '#2563eb', marginRight: 8 },
  iconChipActive: { backgroundColor: '#2563eb' },
  error: { fontSize: 16, color: '#b91c1c', marginBottom: 10 },
  addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#2563eb', borderRadius: 14, paddingVertical: 14 },
  addText: { fontSize: 20, fontWeight: 'bold', color: '#ffffff', marginLeft: 8 },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fef3c7', borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 2, borderColor: '#f59e0b' },
  rowTime: { fontSize: 16, fontWeight: 'bold', color: '#b45309' },
  rowTitle: { fontSize: 20, fontWeight: 'bold', color: '#78350f' },
});