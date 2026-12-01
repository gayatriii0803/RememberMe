import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GAME_HISTORY } from './CaregiverData';
import { DIFFICULTY } from './Card';

const BAR_MAX = 120;

function formatTime(total: number) {
  return `${Math.floor(total / 60)}:${(total % 60).toString().padStart(2, '0')}`;
}
function shortDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function ProgressScreen() {
  const games = GAME_HISTORY;
  const avg = (key: 'moves' | 'seconds') =>
    games.length ? Math.round(games.reduce((s, g) => s + g[key], 0) / games.length) : 0;
  const recent = games.slice(-7);
  const maxSec = Math.max(1, ...recent.map((g) => g.seconds));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Progress</Text>
        <Text style={styles.subtitle}>Memory Match results</Text>

        <View style={styles.summary}>
          {[
            { label: 'Games', value: String(games.length) },
            { label: 'Avg. moves', value: String(avg('moves')) },
            { label: 'Avg. time', value: formatTime(avg('seconds')) },
          ].map((s) => (
            <View key={s.label} style={styles.tile}>
              <Text style={styles.tileValue}>{s.value}</Text>
              <Text style={styles.tileLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.section}>Time per game (last 7)</Text>
        <View style={styles.chart}>
          {recent.map((g) => (
            <View key={g.date} style={styles.barCol}>
              <Text style={styles.barValue}>{formatTime(g.seconds)}</Text>
              <View style={[styles.bar, { height: Math.max(6, (g.seconds / maxSec) * BAR_MAX) }]} />
              <Text style={styles.barLabel}>{shortDate(g.date)}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.section}>History</Text>
        {[...games].reverse().map((g) => (
          <View key={g.date} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>{shortDate(g.date)}</Text>
              <Text style={styles.rowSub}>{DIFFICULTY[g.difficulty].label}</Text>
            </View>
            <Text style={styles.rowStat}>{g.moves} moves</Text>
            <Text style={styles.rowStat}>{formatTime(g.seconds)}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#eff6ff' },
  container: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 34, fontWeight: 'bold', color: '#1e3a8a' },
  subtitle: { fontSize: 18, color: '#475569', marginBottom: 12 },
  summary: { flexDirection: 'row', justifyContent: 'space-between' },
  tile: { flex: 1, marginHorizontal: 4, backgroundColor: '#ffffff', borderRadius: 16, padding: 12, alignItems: 'center', borderWidth: 2, borderColor: '#bfdbfe' },
  tileValue: { fontSize: 24, fontWeight: 'bold', color: '#1e3a8a' },
  tileLabel: { fontSize: 14, color: '#475569', marginTop: 2 },
  section: { fontSize: 22, fontWeight: 'bold', color: '#1e3a8a', marginTop: 20, marginBottom: 8 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', backgroundColor: '#ffffff', borderRadius: 16, padding: 12, borderWidth: 2, borderColor: '#bfdbfe' },
  barCol: { alignItems: 'center', flex: 1 },
  bar: { width: 22, backgroundColor: '#2563eb', borderRadius: 6, marginVertical: 4 },
  barValue: { fontSize: 11, color: '#475569' },
  barLabel: { fontSize: 11, color: '#475569' },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 2, borderColor: '#bfdbfe' },
  rowTitle: { fontSize: 18, fontWeight: 'bold', color: '#1e3a8a' },
  rowSub: { fontSize: 14, color: '#475569' },
  rowStat: { fontSize: 16, fontWeight: '600', color: '#1e293b', marginLeft: 14 },
});