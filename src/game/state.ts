import { BOARD_SIZE } from './constants';
import type { GameState, Player } from './types';
import { recordRepetition } from './winning';

export function createGame(): GameState {
  return {
    board: Array.from({ length: BOARD_SIZE }, () => null),
    activePlayer: 'X',
    phase: 'placement',
    outcome: null,
    piecesPlaced: { X: 0, O: 0 },
    turnsStarted: { X: 1, O: 0 },
    cooldowns: [],
    reversalRestrictions: { X: null, O: null },
    movementCount: 0,
    repetitionCounts: {},
  };
}

export function startNewGame(): GameState {
  return createGame();
}

export function otherPlayer(player: Player): Player {
  return player === 'X' ? 'O' : 'X';
}

export function beginTurn(state: GameState, player: Player): GameState {
  const turnsStarted = {
    ...state.turnsStarted,
    [player]: state.turnsStarted[player] + 1,
  };

  return {
    ...state,
    activePlayer: player,
    turnsStarted,
    cooldowns: state.cooldowns.filter(
      (cooldown) =>
        cooldown.owner !== player || cooldown.expiresOnOwnerTurn > turnsStarted[player],
    ),
  };
}

export function enterMovementPhase(state: GameState): GameState {
  const movementState: GameState = { ...state, phase: 'movement' };
  return recordRepetition(movementState);
}
