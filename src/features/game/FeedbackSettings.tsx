import { Switch, StyleSheet, Text, View } from 'react-native';

import { useAppStore } from '../../store/appStore';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

export function FeedbackSettings() {
  const { soundEnabled, hapticsEnabled } = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>GAME FEEDBACK</Text>
      <View style={styles.options}>
        <View style={styles.option}>
          <Text style={styles.label}>Sound effects</Text>
          <Switch
            accessibilityLabel="Sound effects"
            value={soundEnabled}
            onValueChange={(enabled) => void updateSettings({ soundEnabled: enabled })}
            trackColor={{ false: colors.border, true: colors.x }}
            thumbColor={colors.text}
          />
        </View>
        <View style={styles.option}>
          <Text style={styles.label}>Haptics</Text>
          <Switch
            accessibilityLabel="Haptic feedback"
            value={hapticsEnabled}
            onValueChange={(enabled) => void updateSettings({ hapticsEnabled: enabled })}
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
