export { BOARD_SIZE, MOVEMENT_LIMIT, PIECES_PER_PLAYER, REPETITION_LIMIT, WINNING_COMBINATIONS } from './constants';
export { getLegalMoves, getLegalMovesForPiece, isLegalMove } from './movement';
export { createGame, startNewGame } from './state';
export { getLegalDestinations, movePiece, placePiece } from './transitions';
export { checkDraw, checkWinner, getRepetitionSignature, getWinningCombination } from './winning';
export type {
  Cooldown,
  DrawReason,
  GameActionResult,
  GameErrorCode,
  GameOutcome,
  GamePhase,
  GameState,
  Piece,
  Player,
  ReversalRestriction,
  TileIndex,
} from './types';
