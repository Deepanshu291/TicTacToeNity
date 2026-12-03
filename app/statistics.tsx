import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppStore } from '@/store/appStore';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

export default function StatisticsScreen() {
  const matches = useAppStore((state) => state.completedMatches);
  const xWins = matches.filter((match) => match.result === 'X').length;
  const oWins = matches.filter((match) => match.result === 'O').length;
  const draws = matches.filter((match) => match.result === 'draw').length;
  const averageDuration = matches.length
    ? matches.reduce((total, match) => total + match.durationMs, 0) / matches.length
    : 0;
  const totalMovements = matches.reduce((total, match) => total + match.movementCount, 0);

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>MATCH RECORD</Text>
        <View style={styles.grid}>
          <StatisticCard label="GAMES PLAYED" value={String(matches.length)} />
          <StatisticCard label="X WINS" value={String(xWins)} accent="x" />
          <StatisticCard label="O WINS" value={String(oWins)} accent="o" />
          <StatisticCard label="DRAWS" value={String(draws)} />
          <StatisticCard label="AVG. DURATION" value={formatDuration(averageDuration)} />
          <StatisticCard label="MOVEMENTS" value={String(totalMovements)} />
        </View>

        <Text style={styles.heading}>RECENT MATCHES</Text>
        {matches.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No completed matches yet</Text>
            <Text style={styles.emptyText}>Finished local games will appear here.</Text>
          </View>
        ) : (
          [...matches].reverse().slice(0, 20).map((match) => (
            <View key={match.id} style={styles.matchRow}>
              <View>
                <Text style={styles.matchResult}>{match.result === 'draw' ? 'Draw' : `Player ${match.result} wins`}</Text>
                <Text style={styles.matchDate}>{new Date(match.completedAt).toLocaleDateString()}</Text>
              </View>
              <View style={styles.matchStats}>
                <Text style={styles.matchDuration}>{formatDuration(match.durationMs)}</Text>
                <Text style={styles.matchMovements}>{match.movementCount} moves</Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatisticCard({ label, value, accent }: { readonly label: string; readonly value: string; readonly accent?: 'x' | 'o' }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, accent === 'x' && styles.xValue, accent === 'o' && styles.oValue]}>{value}</Text>
    </View>
  );
}

function formatDuration(durationMs: number): string {
  const totalSeconds = Math.floor(Math.max(0, durationMs) / 1000);
  return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  heading: { color: colors.accent, fontSize: 11, fontWeight: '800', letterSpacing: 1.2, marginBottom: spacing.sm, marginTop: spacing.md },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  statCard: { width: '48%', minHeight: 96, flexGrow: 1, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 18, padding: spacing.md, justifyContent: 'space-between' },
  statLabel: { color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  statValue: { color: colors.text, fontSize: 27, fontWeight: '900' },
  xValue: { color: colors.x },
  oValue: { color: colors.o },
  emptyCard: { borderRadius: 18, padding: spacing.lg, backgroundColor: colors.surface, alignItems: 'center' },
  emptyTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  emptyText: { color: colors.textMuted, fontSize: 13, textAlign: 'center', marginTop: spacing.xs },
  matchRow: { minHeight: 66, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.surface, borderRadius: 15, paddingHorizontal: spacing.md, marginBottom: spacing.xs },
  matchResult: { color: colors.text, fontSize: 14, fontWeight: '700' },
  matchDate: { color: colors.textMuted, fontSize: 11, marginTop: 3 },
  matchStats: { alignItems: 'flex-end' },
  matchDuration: { color: colors.text, fontSize: 13, fontWeight: '700' },
  matchMovements: { color: colors.textMuted, fontSize: 11, marginTop: 3 },
});
