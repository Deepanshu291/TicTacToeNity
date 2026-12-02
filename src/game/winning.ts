import { MOVEMENT_LIMIT, REPETITION_LIMIT, WINNING_COMBINATIONS } from './constants';
import type { GameState, Piece, Player, TileIndex } from './types';

export function getWinningCombination(
  board: readonly (Piece | null)[],
): readonly TileIndex[] | null {
  for (const combination of WINNING_COMBINATIONS) {
    const firstPiece = board[combination[0]];
    if (!firstPiece) continue;

    if (combination.every((tile) => board[tile]?.player === firstPiece.player)) {
      return combination;
    }
  }

  return null;
}

export function checkWinner(board: readonly (Piece | null)[]): Player | null {
  const combination = getWinningCombination(board);
  return combination ? board[combination[0]]?.player ?? null : null;
}

export function checkDraw(state: GameState): GameState['outcome'] | null {
  if (state.phase !== 'movement') return null;
  if (state.movementCount >= MOVEMENT_LIMIT) {
    return { type: 'draw', reason: 'movement-limit' };
  }

  const signature = getRepetitionSignature(state);
  if ((state.repetitionCounts[signature] ?? 0) >= REPETITION_LIMIT) {
    return { type: 'draw', reason: 'repetition' };
  }

  if (getLegalMoves(state).length === 0) {
    return { type: 'draw', reason: 'no-legal-moves' };
  }

  return null;
}

export function getRepetitionSignature(state: GameState): string {
  const board = state.board.map((piece) => (piece ? `${piece.player}:${piece.id}` : null));
  const cooldowns = [...state.cooldowns]
    .map((cooldown) => ({
      tile: cooldown.tile,
      owner: cooldown.owner,
      remaining: cooldown.expiresOnOwnerTurn - state.turnsStarted[cooldown.owner],
    }))
    .sort((left, right) => left.tile - right.tile);

  return JSON.stringify({
    board,
    activePlayer: state.activePlayer,
    cooldowns,
    reversalRestrictions: {
      X: state.reversalRestrictions.X,
      O: state.reversalRestrictions.O,
    },
  });
}

import { getLegalMoves } from './movement';

export function recordRepetition(state: GameState): GameState {
  const signature = getRepetitionSignature(state);
  return {
    ...state,
    repetitionCounts: {
      ...state.repetitionCounts,
      [signature]: (state.repetitionCounts[signature] ?? 0) + 1,
    },
  };
}
