import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import type { GameState, TileIndex } from '../../game';
import type { GameUiEvent } from '../../store/gameStore';

interface GameBoardProps {
  readonly game: GameState;
  readonly selectedPieceId: string | null;
  readonly legalDestinations: readonly TileIndex[];
  readonly winningTiles: readonly TileIndex[];
  readonly winningPlayer: 'X' | 'O' | null;
  readonly uiEvent: GameUiEvent | null;
  readonly size: number;
  readonly onTilePress: (tile: TileIndex) => void;
}

export function GameBoard({
  game,
  selectedPieceId,
  legalDestinations,
  winningTiles,
  winningPlayer,
  uiEvent,
  size,
  onTilePress,
}: GameBoardProps) {
  const gap = spacing.sm;
  const padding = spacing.sm;
  const tileSize = (size - padding * 2 - gap * 2) / 3;

  return (
    <View
      accessibilityLabel="Three by three game board"
      style={[styles.board, { width: size, height: size }]}
    >
      {[0, 1, 2].map((row) => (
        <View key={row} style={[styles.row, row < 2 && { marginBottom: gap }]}>
          {[0, 1, 2].map((column) => {
            const tile = row * 3 + column;
            const piece = game.board[tile];
            const isSelected = piece?.id === selectedPieceId;
            const isCoolingDown = game.cooldowns.some((cooldown) => cooldown.tile === tile);
            const isLegalDestination = legalDestinations.includes(tile);
            const winningOrder = winningTiles.indexOf(tile);
            const isWinningTile = winningOrder >= 0;
            const label = getTileAccessibilityLabel(
              tile,
              piece?.player ?? null,
              isSelected,
              isCoolingDown,
              isLegalDestination,
            );

            return (
              <GameTile
                key={tile}
                tile={tile}
                tileSize={tileSize}
                piece={piece}
                selected={isSelected}
                coolingDown={isCoolingDown}
                legalDestination={isLegalDestination}
                winning={isWinningTile}
                winningOrder={winningOrder}
                winningPlayer={winningPlayer}
                uiEvent={uiEvent}
                accessibilityLabel={label}
                onPress={() => onTilePress(tile)}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

interface GameTileProps {
  readonly tile: TileIndex;
  readonly tileSize: number;
  readonly piece: GameState['board'][number];
  readonly selected: boolean;
  readonly coolingDown: boolean;
  readonly legalDestination: boolean;
  readonly winning: boolean;
  readonly winningOrder: number;
  readonly winningPlayer: 'X' | 'O' | null;
  readonly uiEvent: GameUiEvent | null;
  readonly accessibilityLabel: string;
  readonly onPress: () => void;
}

function GameTile({
  tile,
  tileSize,
  piece,
  selected,
  coolingDown,
  legalDestination,
  winning,
  winningOrder,
  winningPlayer,
  uiEvent,
  accessibilityLabel,
  onPress,
}: GameTileProps) {
  const scale = useSharedValue(selected ? 1.035 : 1);
  const tileMotionStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  useEffect(() => {
    scale.value = withSpring(selected ? 1.035 : 1, { damping: 15, stiffness: 220 });
  }, [scale, selected]);

  return (
    <Animated.View style={[{ width: tileSize, height: tileSize }, tileMotionStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected }}
        onPress={onPress}
        style={[
          styles.tile,
          { width: tileSize, height: tileSize },
          legalDestination && styles.legalTile,
          selected && styles.selectedTile,
        ]}
      >
        {coolingDown && (
          <Animated.View
            pointerEvents="none"
            entering={FadeIn.duration(140)}
            exiting={FadeOut.duration(220)}
            style={styles.cooldownOverlay}
          />
        )}
        {winning && (
          <Animated.View
            pointerEvents="none"
            entering={FadeIn.delay(winningOrder * 80).duration(240)}
            exiting={FadeOut.duration(100)}
            style={[
              styles.winningOverlay,
              winningPlayer === 'X' ? styles.winningX : styles.winningO,
            ]}
          />
        )}
        <Text style={styles.tileLabel}>{tile + 1}</Text>
        {piece ? (
          <PieceToken
            piece={piece}
            tile={tile}
            tileSize={tileSize}
            selected={selected}
            uiEvent={uiEvent}
          />
        ) : coolingDown ? (
          <Animated.Text entering={FadeIn.duration(140)} exiting={FadeOut.duration(100)} style={styles.cooldownMark}>
            LOCKED
          </Animated.Text>
        ) : legalDestination ? (
          <Animated.View
            entering={ZoomIn.duration(180)}
            exiting={FadeOut.duration(100)}
            style={styles.destinationMark}
          />
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

interface PieceTokenProps {
  readonly piece: NonNullable<GameState['board'][number]>;
  readonly tile: TileIndex;
  readonly tileSize: number;
  readonly selected: boolean;
  readonly uiEvent: GameUiEvent | null;
}

function PieceToken({ piece, tile, tileSize, selected, uiEvent }: PieceTokenProps) {
  const movement = uiEvent?.type === 'move' && uiEvent.pieceId === piece.id ? uiEvent : null;
  const cellStep = tileSize + spacing.sm;
  const startX = movement ? (movement.fromTile % 3 - tile % 3) * cellStep : 0;
  const startY = movement
    ? (Math.floor(movement.fromTile / 3) - Math.floor(tile / 3)) * cellStep
    : 0;
  const translateX = useSharedValue(startX);
  const translateY = useSharedValue(startY);
  const scale = useSharedValue(selected ? 1.12 : 1);
  const motionStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  useEffect(() => {
    if (movement) {
      const timing = { duration: 260, easing: Easing.out(Easing.cubic) };
      translateX.value = withTiming(0, timing);
      translateY.value = withTiming(0, timing);
    }
  }, [movement?.id, translateX, translateY]);

  useEffect(() => {
    scale.value = withSpring(selected ? 1.12 : 1, { damping: 12, stiffness: 210 });
  }, [scale, selected]);

  return (
    <Animated.View
      entering={ZoomIn.duration(150)}
      exiting={FadeOut.duration(100)}
      style={styles.pieceContainer}
    >
      <Animated.View style={motionStyle}>
        <Text style={[styles.piece, piece.player === 'X' ? styles.xPiece : styles.oPiece]}>
          {piece.player}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

function getTileAccessibilityLabel(
  tile: TileIndex,
  player: 'X' | 'O' | null,
  selected: boolean,
  coolingDown: boolean,
  legalDestination: boolean,
): string {
  const parts = [`Tile ${tile + 1}`];
  if (player) parts.push(`${player} piece`);
  if (selected) parts.push('selected');
  if (coolingDown) parts.push('cooling down, unavailable');
  if (legalDestination) parts.push('legal destination');
  if (!player && !coolingDown && !legalDestination) parts.push('empty');
  return parts.join(', ');
}

const styles = StyleSheet.create({
  board: {
    alignSelf: 'center',
    padding: spacing.sm,
    borderRadius: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  tile: {
    borderRadius: 16,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  legalTile: { backgroundColor: '#23415E', borderColor: colors.accent },
  selectedTile: { borderColor: colors.text, shadowColor: colors.accent, shadowOpacity: 0.35, shadowRadius: 8, elevation: 4 },
  cooldownOverlay: {
    ...StyleSheet.absoluteFill,
    borderRadius: 14,
    backgroundColor: '#28313F',
    borderColor: colors.border,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  winningOverlay: { ...StyleSheet.absoluteFill, borderRadius: 14, borderWidth: 3 },
  winningX: { borderColor: colors.x, backgroundColor: 'rgba(85,169,255,0.13)' },
  winningO: { borderColor: colors.o, backgroundColor: 'rgba(242,190,88,0.13)' },
  pieceContainer: { alignItems: 'center', justifyContent: 'center' },
  piece: { fontSize: 44, fontWeight: '900' },
  xPiece: { color: colors.x },
  oPiece: { color: colors.o },
  tileLabel: { position: 'absolute', top: 7, left: 9, color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  cooldownMark: { color: colors.textMuted, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  destinationMark: { width: 14, height: 14, borderRadius: 7, backgroundColor: colors.accent },
});
