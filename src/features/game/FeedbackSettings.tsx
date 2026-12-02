import { Switch, StyleSheet, Text, View } from 'react-native';

import { useGameStore } from '../../store/gameStore';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

export function FeedbackSettings() {
  const { soundEnabled, hapticsEnabled } = useGameStore((state) => state.feedbackSettings);
  const setSoundEnabled = useGameStore((state) => state.setSoundEnabled);
  const setHapticsEnabled = useGameStore((state) => state.setHapticsEnabled);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>GAME FEEDBACK</Text>
      <View style={styles.options}>
        <View style={styles.option}>
          <Text style={styles.label}>Sound effects</Text>
          <Switch
            accessibilityLabel="Sound effects"
            value={soundEnabled}
            onValueChange={setSoundEnabled}
            trackColor={{ false: colors.border, true: colors.x }}
            thumbColor={colors.text}
          />
        </View>
        <View style={styles.option}>
          <Text style={styles.label}>Haptics</Text>
          <Switch
            accessibilityLabel="Haptic feedback"
            value={hapticsEnabled}
            onValueChange={setHapticsEnabled}
            trackColor={{ false: colors.border, true: colors.o }}
            thumbColor={colors.text}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 390,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  heading: { color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 1, marginBottom: spacing.xs },
  options: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  option: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { color: colors.text, fontSize: 12, fontWeight: '600', flexShrink: 1 },
});
