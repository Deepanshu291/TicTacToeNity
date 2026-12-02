import { MOVEMENT_LIMIT, PIECES_PER_PLAYER } from './constants';
import { checkDraw, checkWinner, recordRepetition } from './winning';
import { getLegalMovesForPiece, hasImmediateReversal, isDestinationCoolingDown, isValidTile } from './movement';
import { beginTurn, enterMovementPhase, otherPlayer } from './state';
import type { GameActionResult, GameState, Player, TileIndex } from './types';

function rejected(error: Extract<GameActionResult, { ok: false }>['error']): GameActionResult {
  return { ok: false, error };
}

function accepted(state: GameState): GameActionResult {
  return { ok: true, state };
}

export function placePiece(
  state: GameState,
  player: Player,
  tile: TileIndex,
): GameActionResult {
  if (state.phase === 'finished' || state.outcome) return rejected('game-finished');
  if (state.phase !== 'placement') return rejected('wrong-phase');
  if (player !== state.activePlayer) return rejected('wrong-turn');
  if (!isValidTile(tile)) return rejected('invalid-tile');
  if (state.board[tile] !== null) return rejected('occupied-tile');
  if (state.piecesPlaced[player] >= PIECES_PER_PLAYER) return rejected('wrong-phase');

  const pieceNumber = state.piecesPlaced[player] + 1;
  const board = state.board.slice();
  board[tile] = { id: `${player}-${pieceNumber}`, player };
  const piecesPlaced = { ...state.piecesPlaced, [player]: pieceNumber };
  const winner = checkWinner(board);

  let nextState: GameState = {
    ...state,
    board,
    piecesPlaced,
    phase: winner ? 'finished' : state.phase,
    outcome: winner ? { type: 'win', winner } : null,
  };

  if (winner) return accepted(nextState);

  const nextPlayer = otherPlayer(player);
  nextState = beginTurn(nextState, nextPlayer);
  if (piecesPlaced.X === PIECES_PER_PLAYER && piecesPlaced.O === PIECES_PER_PLAYER) {
    nextState = enterMovementPhase(nextState);
  }

  return accepted(nextState);
}

export function movePiece(
  state: GameState,
  player: Player,
  pieceId: string,
  destination: TileIndex,
): GameActionResult {
  if (state.phase === 'finished' || state.outcome) return rejected('game-finished');
  if (state.phase !== 'movement') return rejected('wrong-phase');
  if (player !== state.activePlayer) return rejected('wrong-turn');
  if (!isValidTile(destination)) return rejected('invalid-tile');

  const sourceTile = state.board.findIndex((piece) => piece?.id === pieceId);
  const piece = state.board[sourceTile];
  if (!piece) return rejected('piece-not-found');
  if (piece.player !== player) return rejected('opponent-piece');
  if (state.board[destination] !== null) return rejected('occupied-tile');
  if (isDestinationCoolingDown(state, destination)) return rejected('cooldown-tile');
  if (hasImmediateReversal(state, pieceId, destination)) return rejected('immediate-reversal');

  const board = state.board.slice();
  board[sourceTile] = null;
  board[destination] = piece;
  const movementCount = state.movementCount + 1;
  const cooldowns = [
    ...state.cooldowns,
    {
      tile: sourceTile,
      owner: player,
      expiresOnOwnerTurn: state.turnsStarted[player] + 1,
    },
  ];
  const reversalRestrictions = {
    ...state.reversalRestrictions,
    [player]: { pieceId, fromTile: sourceTile, toTile: destination },
  };
  const winner = checkWinner(board);

  let nextState: GameState = {
    ...state,
    board,
    cooldowns,
    reversalRestrictions,
    movementCount,
    outcome: winner ? { type: 'win', winner } : null,
    phase: winner ? 'finished' : 'movement',
  };

  if (winner) return accepted(nextState);

  nextState = beginTurn(nextState, otherPlayer(player));
  if (movementCount < MOVEMENT_LIMIT) {
    nextState = recordRepetition(nextState);
  }

  const draw = checkDraw(nextState);
  if (draw) {
    nextState = { ...nextState, phase: 'finished', outcome: draw };
  }

  return accepted(nextState);
}

export function getLegalDestinations(
  state: GameState,
  pieceId: string,
): readonly TileIndex[] {
  return getLegalMovesForPiece(state, pieceId);
}
