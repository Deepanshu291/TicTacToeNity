import { create } from 'zustand';

import { createGame, getLegalMovesForPiece, movePiece, placePiece } from '../game';
import type { GameErrorCode, GameOutcome, GameState, TileIndex } from '../game';

export type GameUiEvent =
  | { readonly id: number; readonly type: 'place'; readonly pieceId: string; readonly tile: TileIndex; readonly outcome: GameOutcome | null }
  | { readonly id: number; readonly type: 'move'; readonly pieceId: string; readonly fromTile: TileIndex; readonly toTile: TileIndex; readonly expiredCooldownTiles: readonly TileIndex[]; readonly outcome: GameOutcome | null }
  | { readonly id: number; readonly type: 'invalid' }
  | { readonly id: number; readonly type: 'selection' }
  | { readonly id: number; readonly type: 'restart' };

let nextEventId = 1;
let nextSessionSequence = 1;

function createSessionIdentity(): { readonly sessionId: string; readonly sessionStartedAt: number } {
  const sessionStartedAt = Date.now();
  return { sessionId: `${sessionStartedAt}-${nextSessionSequence++}`, sessionStartedAt };
}

function createEvent<T extends Omit<GameUiEvent, 'id'>>(event: T): T & { readonly id: number } {
  return { ...event, id: nextEventId++ };
}

interface GameStore {
  readonly game: GameState;
  readonly sessionId: string;
  readonly sessionStartedAt: number;
  readonly selectedPieceId: string | null;
  readonly feedback: string | null;
  readonly uiEvent: GameUiEvent | null;
  pressTile: (tile: TileIndex) => void;
  startNewGame: () => void;
}

const ERROR_MESSAGES: Readonly<Record<GameErrorCode, string>> = {
  'game-finished': 'This game has ended.',
  'wrong-phase': 'That action is not available in this phase.',
  'wrong-turn': 'Wait for your turn.',
  'invalid-tile': 'That tile is outside the board.',
  'occupied-tile': 'That tile is occupied.',
  'piece-not-found': 'That piece is no longer on the board.',
  'opponent-piece': 'Choose one of your own pieces.',
  'cooldown-tile': 'That tile is cooling down.',
  'immediate-reversal': 'Move another piece before returning there.',
};

export const useGameStore = create<GameStore>((set, get) => ({
  game: createGame(),
  ...createSessionIdentity(),
  selectedPieceId: null,
  feedback: null,
  uiEvent: null,

  pressTile: (tile) => {
    const { game, selectedPieceId } = get();

    if (game.phase === 'placement') {
      const result = placePiece(game, game.activePlayer, tile);
      if (!result.ok) {
        set({ feedback: ERROR_MESSAGES[result.error], uiEvent: createEvent({ type: 'invalid' }) });
        return;
      }
      const placedPiece = result.state.board[tile];
      set({
        game: result.state,
        selectedPieceId: null,
        feedback: null,
        uiEvent: placedPiece
          ? createEvent({ type: 'place', pieceId: placedPiece.id, tile, outcome: result.state.outcome })
          : null,
      });
      return;
    }

    if (game.phase === 'finished') {
      set({ feedback: ERROR_MESSAGES['game-finished'], uiEvent: createEvent({ type: 'invalid' }) });
      return;
    }

    const tappedPiece = game.board[tile];
    if (tappedPiece?.player === game.activePlayer) {
      if (selectedPieceId === tappedPiece.id) {
        set({ selectedPieceId: null, feedback: null, uiEvent: createEvent({ type: 'selection' }) });
        return;
      }
      set({ selectedPieceId: tappedPiece.id, feedback: null, uiEvent: createEvent({ type: 'selection' }) });
      return;
    }

    if (!selectedPieceId) {
      set({ feedback: 'Select one of your pieces first.', uiEvent: createEvent({ type: 'invalid' }) });
      return;
    }

    const result = movePiece(game, game.activePlayer, selectedPieceId, tile);
    if (!result.ok) {
      set({ feedback: ERROR_MESSAGES[result.error], uiEvent: createEvent({ type: 'invalid' }) });
      return;
    }
    const fromTile = game.board.findIndex((piece) => piece?.id === selectedPieceId);
    const expiredCooldownTiles = game.cooldowns
      .filter((cooldown) => !result.state.cooldowns.some((active) => active.tile === cooldown.tile))
      .map((cooldown) => cooldown.tile);
    set({
      game: result.state,
      selectedPieceId: null,
      feedback: null,
      uiEvent: createEvent({
        type: 'move',
        pieceId: selectedPieceId,
        fromTile,
        toTile: tile,
        expiredCooldownTiles,
        outcome: result.state.outcome,
      }),
    });
  },

  startNewGame: () => set({
    game: createGame(),
    ...createSessionIdentity(),
    selectedPieceId: null,
    feedback: null,
    uiEvent: createEvent({ type: 'restart' }),
  }),
}));

export function getSelectedPieceDestinations(
  game: GameState,
  selectedPieceId: string | null,
): readonly TileIndex[] {
  return selectedPieceId ? getLegalMovesForPiece(game, selectedPieceId) : [];
}
