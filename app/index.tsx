import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <View style={styles.brandMark} accessibilityLabel="Three in a Row logo">
          <Text style={styles.brandX}>X</Text>
          <Text style={styles.brandO}>O</Text>
        </View>
        <Text style={styles.title}>Infinte TicTacToe</Text>
        <Text style={styles.subtitle}>A small board. A big next move.</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Play Local Game"
          onPress={() => router.push('/game')}
          style={styles.primaryButton}
        >
          <Text style={styles.primaryButtonText}>Play Local Game</Text>
        </Pressable>

        <View style={styles.secondaryActions}>
          <Pressable accessibilityRole="button" onPress={() => router.push('/statistics')} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Statistics</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.push('/settings')} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>Settings</Text>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.push('/how-to-play')} style={styles.rulesButton}>
          <Text style={styles.rulesButtonText}>How to Play</Text>
        </Pressable>

        <Text style={styles.footer}>Two players · One device</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  brandMark: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  brandX: { color: colors.x, fontSize: 34, fontWeight: '800' },
  brandO: { color: colors.o, fontSize: 34, fontWeight: '800' },
  title: { color: colors.text, fontSize: 32, fontWeight: '800', letterSpacing: 0.2 },
  subtitle: { color: colors.textMuted, fontSize: 16, marginTop: spacing.sm, marginBottom: spacing.xxl },
  primaryButton: {
    minHeight: 56,
    width: 240,
    borderRadius: 18,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primaryButtonText: { color: colors.background, fontSize: 17, fontWeight: '800' },
  secondaryActions: { width: 240, flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  secondaryButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 15,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: { color: colors.text, fontSize: 14, fontWeight: '700' },
  rulesButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.lg, marginTop: spacing.xs },
  rulesButtonText: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  footer: { color: colors.textMuted, fontSize: 13, marginTop: spacing.lg },
});
