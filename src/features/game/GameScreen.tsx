import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, LinearTransition, ZoomIn } from 'react-native-reanimated';

import { getWinningCombination } from '../../game';
import { useAppStore } from '../../store/appStore';
import { getSelectedPieceDestinations, useGameStore } from '../../store/gameStore';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { GameBoard } from './GameBoard';
import { GameFeedbackEffects } from './GameFeedbackEffects';
import { FeedbackSettings } from './FeedbackSettings';

export function GameScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const game = useGameStore((state) => state.game);
  const sessionId = useGameStore((state) => state.sessionId);
  const sessionStartedAt = useGameStore((state) => state.sessionStartedAt);
  const selectedPieceId = useGameStore((state) => state.selectedPieceId);
  const feedback = useGameStore((state) => state.feedback);
  const uiEvent = useGameStore((state) => state.uiEvent);
  const pressTile = useGameStore((state) => state.pressTile);
  const startNewGame = useGameStore((state) => state.startNewGame);
  const completedMatch = useAppStore((state) => state.completedMatches.find((match) => match.id === sessionId));
  const legalDestinations = getSelectedPieceDestinations(game, selectedPieceId);
  const winningTiles = game.outcome?.type === 'win' ? getWinningCombination(game.board) ?? [] : [];
  const boardSize = Math.min(width - spacing.xl * 2, 390);
  const activeLabel = game.phase === 'finished' ? 'MATCH COMPLETE' : `${game.activePlayer} TO MOVE`;

  useEffect(() => {
    if (game.phase !== 'finished' || !game.outcome) return;
    void useAppStore.getState().recordCompletedMatch({
      id: sessionId,
      result: game.outcome.type === 'win' ? game.outcome.winner : 'draw',
      startedAt: sessionStartedAt,
      movementCount: game.movementCount,
    });
  }, [game.movementCount, game.outcome, game.phase, sessionId, sessionStartedAt]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <GameFeedbackEffects />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.turnRow}>
          <Animated.View layout={LinearTransition.springify()} style={[styles.turnBadge, game.activePlayer === 'X' && game.phase !== 'finished' && styles.activeX]}>
            <Animated.Text key={`x-${game.activePlayer === 'X'}`} entering={ZoomIn.duration(180)} style={[styles.badgeSymbol, styles.xText]}>X</Animated.Text>
            <Text style={styles.badgeCaption}>PLAYER X</Text>
            <Text style={styles.pieceCount}>{game.piecesPlaced.X} / 3</Text>
          </Animated.View>
          <Animated.View layout={LinearTransition.springify()} style={[styles.turnBadge, game.activePlayer === 'O' && game.phase !== 'finished' && styles.activeO]}>
            <Animated.Text key={`o-${game.activePlayer === 'O'}`} entering={ZoomIn.duration(180)} style={[styles.badgeSymbol, styles.oText]}>O</Animated.Text>
            <Text style={styles.badgeCaption}>PLAYER O</Text>
            <Text style={styles.pieceCount}>{game.piecesPlaced.O} / 3</Text>
          </Animated.View>
        </View>

        <Animated.View
          key={`${game.phase}-${game.activePlayer}-${selectedPieceId ?? 'none'}`}
          entering={FadeInDown.duration(180)}
          style={styles.instructionBlock}
          accessibilityLiveRegion="polite"
        >
          <Text style={styles.phaseLabel}>{game.phase === 'placement' ? 'PLACEMENT PHASE' : game.phase === 'movement' ? 'MOVEMENT PHASE' : 'RESULT'}</Text>
          <Text style={styles.activeLabel}>{activeLabel}</Text>
          <Text style={styles.instruction}>{getInstruction(game, selectedPieceId)}</Text>
        </Animated.View>

        <GameBoard
          game={game}
          selectedPieceId={selectedPieceId}
          legalDestinations={legalDestinations}
          winningTiles={winningTiles}
          winningPlayer={game.outcome?.type === 'win' ? game.outcome.winner : null}
          uiEvent={uiEvent}
          size={boardSize}
          onTilePress={pressTile}
        />

        <View style={styles.gameInfo}>
          <Text style={styles.movementCount}>Movement actions: {game.movementCount} / 20</Text>
          {game.cooldowns.length > 0 && (
            <Text style={styles.cooldownInfo}>
              Cooling down: {game.cooldowns.map(({ tile }) => tile + 1).join(', ')}
            </Text>
          )}
          {feedback && <Text style={styles.feedback} accessibilityLiveRegion="polite">{feedback}</Text>}
        </View>

        {game.phase !== 'finished' && (
          <Pressable
            accessibilityRole="button"
            onPress={startNewGame}
            style={({ pressed }) => [styles.restartButton, pressed && styles.restartPressed]}
          >
            <Text style={styles.restartText}>Restart Game</Text>
          </Pressable>
        )}
        {/* <FeedbackSettings /> */}
      </ScrollView>
      <Modal
        transparent
        visible={game.phase === 'finished'}
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => undefined}
      >
        <View style={styles.modalBackdrop}>
          <Animated.View entering={FadeIn.duration(180)} style={styles.modalScrim} />
          <Animated.View entering={ZoomIn.springify().damping(15)} style={styles.resultCard}>
            <Text style={styles.resultKicker}>Inifinte TicTacToe</Text>
            <Text style={styles.resultTitle}>{game.outcome?.type === 'win' ? `${game.outcome.winner} wins!` : 'It’s a draw'}</Text>
            <Text style={styles.resultMessage}>{getResultMessage(game)}</Text>
            <Text style={styles.resultStats}>Duration · {formatDuration(completedMatch?.durationMs ?? Date.now() - sessionStartedAt)}</Text>
            <Text style={styles.resultStats}>{game.movementCount} movement actions</Text>
            <Pressable
              accessibilityRole="button"
              onPress={startNewGame}
              style={({ pressed }) => [styles.playAgainButton, pressed && styles.restartPressed]}
            >
              <Text style={styles.playAgainText}>Play Again</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                startNewGame();
                router.replace('/');
              }}
              style={styles.homeButton}
            >
              <Text style={styles.homeButtonText}>Home</Text>
            </Pressable>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function formatDuration(durationMs: number): string {
  const totalSeconds = Math.floor(Math.max(0, durationMs) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

function getInstruction(
  game: ReturnType<typeof useGameStore.getState>['game'],
  selectedPieceId: string | null,
): string {
  if (game.outcome?.type === 'win') return `${game.outcome.winner} wins!`;
  if (game.outcome?.type === 'draw') {
    if (game.outcome.reason === 'movement-limit') return 'Draw: the 20-move limit was reached.';
    if (game.outcome.reason === 'repetition') return 'Draw: the same position occurred three times.';
    return 'Draw: the active player has no legal moves.';
  }
  if (game.phase === 'placement') return `${game.activePlayer}: place a piece on an empty tile.`;
  if (selectedPieceId) return 'Choose a highlighted destination. Tap the selected piece again to deselect.';
  return `${game.activePlayer}: select one of your pieces.`;
}

function getResultMessage(game: ReturnType<typeof useGameStore.getState>['game']): string {
  if (game.outcome?.type === 'win') return 'A winning line is complete.';
  if (game.outcome?.type === 'draw' && game.outcome.reason === 'movement-limit') {
    return 'The 20-move limit was reached.';
  }
  if (game.outcome?.type === 'draw' && game.outcome.reason === 'repetition') {
    return 'The same position occurred three times.';
  }
  return 'The active player has no legal moves.';
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, alignItems: 'center', padding: spacing.lg, paddingBottom: spacing.xl },
  turnRow: { width: '100%', maxWidth: 390, flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  turnBadge: {
    flex: 1,
    minHeight: 86,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeX: { borderColor: colors.x, backgroundColor: '#192D44' },
  activeO: { borderColor: colors.o, backgroundColor: '#302B21' },
  badgeSymbol: { fontSize: 24, fontWeight: '900', lineHeight: 27 },
  xText: { color: colors.x },
  oText: { color: colors.o },
  badgeCaption: { color: colors.textMuted, fontSize: 10, fontWeight: '700', letterSpacing: 0.8, marginTop: 2 },
  pieceCount: { color: colors.text, fontSize: 13, fontWeight: '700', marginTop: 2 },
  instructionBlock: { alignItems: 'center', marginBottom: spacing.lg },
  phaseLabel: { color: colors.accent, fontSize: 11, fontWeight: '800', letterSpacing: 1.3 },
  activeLabel: { color: colors.text, fontSize: 21, fontWeight: '800', marginTop: spacing.xs },
  instruction: { color: colors.textMuted, fontSize: 14, textAlign: 'center', marginTop: spacing.xs, maxWidth: 330 },
  gameInfo: { alignItems: 'center', marginTop: spacing.md, minHeight: 42 },
  movementCount: { color: colors.textMuted, fontSize: 13, fontWeight: '700' },
  cooldownInfo: { color: colors.o, fontSize: 12, marginTop: spacing.xs },
  feedback: { color: '#FFB4A9', fontSize: 13, fontWeight: '600', marginTop: spacing.xs, textAlign: 'center' },
  restartButton: {
    marginTop: spacing.md,
    minHeight: 48,
    minWidth: 160,
    borderRadius: 16,
    borderColor: colors.border,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
  },
  restartPressed: { opacity: 0.75 },
  restartText: { color: colors.text, fontSize: 15, fontWeight: '700' },
  modalBackdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  modalScrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(5,10,18,0.76)' },
  resultCard: {
    width: '100%',
    maxWidth: 350,
    alignItems: 'center',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.xl,
    elevation: 14,
    shadowColor: '#000',
    shadowOpacity: 0.32,
    shadowRadius: 24,
  },
  resultKicker: { color: colors.accent, fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  resultTitle: { color: colors.text, fontSize: 32, fontWeight: '900', marginTop: spacing.sm },
  resultMessage: { color: colors.textMuted, fontSize: 15, textAlign: 'center', marginTop: spacing.sm },
  resultStats: { color: colors.text, fontSize: 13, fontWeight: '700', marginTop: spacing.lg },
  playAgainButton: {
    minWidth: 190,
    minHeight: 52,
    borderRadius: 17,
    marginTop: spacing.lg,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playAgainText: { color: colors.background, fontSize: 16, fontWeight: '800' },
  homeButton: { minHeight: 44, marginTop: spacing.sm, justifyContent: 'center', paddingHorizontal: spacing.lg },
  homeButtonText: { color: colors.textMuted, fontSize: 14, fontWeight: '700' },
});
