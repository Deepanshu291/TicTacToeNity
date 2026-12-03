import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

const RULE_SECTIONS = [
  {
    title: '1 · Place three pieces each',
    body: 'Players take turns placing X and O on empty tiles. The game moves to the movement phase after all six pieces are placed. A line of three wins immediately, even during placement.',
  },
  {
    title: '2 · Move one of your pieces',
    body: 'Select one of your pieces, then choose a highlighted empty destination. Pieces can move to any legal empty tile; they do not need to move to an adjacent tile.',
  },
  {
    title: '3 · Vacated tiles cool down',
    body: 'The tile a piece leaves is temporarily unavailable to both players. It becomes available again at the beginning of the turn of the player who created the cooldown.',
  },
  {
    title: '4 · No immediate reversal',
    body: 'On your next movement turn, you cannot move the same piece straight back to the tile it just left. Moving a different piece replaces this restriction.',
  },
  {
    title: '5 · Win or draw',
    body: 'Make three in a row horizontally, vertically, or diagonally to win. The game is a draw after 20 movement actions, a third repeated position, or when the active player has no legal move.',
  },
];

export default function HowToPlayScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.intro}>A tactical two-player game for one device. Take turns, plan ahead, and use the cooldown tiles to control the board.</Text>
        {RULE_SECTIONS.map((section) => (
          <View key={section.title} style={styles.ruleCard}>
            <Text style={styles.ruleTitle}>{section.title}</Text>
            <Text style={styles.ruleBody}>{section.body}</Text>
          </View>
        ))}
        <Text style={styles.note}>Tip: tap your selected piece again to deselect it.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  intro: { color: colors.text, fontSize: 15, lineHeight: 23, marginBottom: spacing.lg },
  ruleCard: { borderRadius: 18, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, padding: spacing.md, marginBottom: spacing.sm },
  ruleTitle: { color: colors.accent, fontSize: 15, fontWeight: '800' },
  ruleBody: { color: colors.textMuted, fontSize: 13, lineHeight: 20, marginTop: spacing.xs },
  note: { color: colors.o, fontSize: 13, fontWeight: '700', marginTop: spacing.sm, textAlign: 'center' },
});
