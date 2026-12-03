import { useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FeedbackSettings } from '@/features/game/FeedbackSettings';
import { useAppStore } from '@/store/appStore';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

export default function SettingsScreen() {
  const router = useRouter();
  const resetStatistics = useAppStore((state) => state.resetStatistics);
  const persistenceError = useAppStore((state) => state.persistenceError);

  const confirmReset = () => Alert.alert(
    'Reset statistics?',
    'This permanently clears completed match history from this device.',
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: () => void resetStatistics() },
    ],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <FeedbackSettings />
        <Text style={styles.sectionHeading}>DATA</Text>
        <Pressable accessibilityRole="button" onPress={confirmReset} style={styles.actionRow}>
          <View>
            <Text style={styles.actionTitle}>Reset statistics</Text>
            <Text style={styles.actionDescription}>Clear completed matches saved on this device.</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>

        <Text style={styles.sectionHeading}>HELP</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push('/how-to-play')} style={styles.actionRow}>
          <View>
            <Text style={styles.actionTitle}>Rules and How to Play</Text>
            <Text style={styles.actionDescription}>Review placement, movement, and cooldown rules.</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
        {persistenceError && <Text style={styles.error}>{persistenceError}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  sectionHeading: { color: colors.accent, fontSize: 11, fontWeight: '800', letterSpacing: 1.2, marginTop: spacing.xl, marginBottom: spacing.sm },
  actionRow: { minHeight: 74, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md },
  actionTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  actionDescription: { color: colors.textMuted, fontSize: 12, marginTop: 4, maxWidth: 280 },
  chevron: { color: colors.textMuted, fontSize: 26 },
  error: { color: '#FFB4A9', fontSize: 13, marginTop: spacing.md },
});
