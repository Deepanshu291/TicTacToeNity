import { BOARD_SIZE } from './constants';
import type { GameState, Piece, Player, TileIndex } from './types';

export function getLegalMoves(state: GameState, pieceId?: string): readonly TileIndex[] {
  if (state.phase !== 'movement' || state.outcome) return [];

  const sourceTiles = state.board
    .map((piece, tile) => ({ piece, tile }))
    .filter(({ piece }) => piece?.player === state.activePlayer && (!pieceId || piece.id === pieceId));
  const cooldownTiles = new Set(state.cooldowns.map(({ tile }) => tile));
  const restriction = state.reversalRestrictions[state.activePlayer];
  const legalDestinations: TileIndex[] = [];

  for (const { piece, tile } of sourceTiles) {
    if (!piece) continue;
    for (let destination = 0; destination < BOARD_SIZE; destination += 1) {
      if (state.board[destination] !== null || cooldownTiles.has(destination)) continue;
      if (
        restriction?.pieceId === piece.id &&
        restriction.toTile === tile &&
        restriction.fromTile === destination
      ) {
        continue;
      }
      legalDestinations.push(destination);
    }
  }

  return legalDestinations;
}

export function getLegalMovesForPiece(state: GameState, pieceId: string): readonly TileIndex[] {
  if (state.phase !== 'movement' || state.outcome) return [];

  const piece = findPiece(state.board, pieceId);
  if (!piece || piece.player !== state.activePlayer) return [];

  const restriction = state.reversalRestrictions[state.activePlayer];
  const sourceTile = state.board.findIndex((candidate) => candidate?.id === pieceId);
  const cooldownTiles = new Set(state.cooldowns.map(({ tile }) => tile));

  return state.board.flatMap((occupant, tile) => {
    if (occupant !== null || cooldownTiles.has(tile)) return [];
    if (
      restriction?.pieceId === pieceId &&
      restriction.toTile === sourceTile &&
      restriction.fromTile === tile
    ) {
      return [];
    }
    return [tile];
  });
}

export function findPiece(
  board: readonly (Piece | null)[],
  pieceId: string,
): Piece | null {
  return board.find((piece) => piece?.id === pieceId) ?? null;
}

export function isValidTile(tile: number): tile is TileIndex {
  return Number.isInteger(tile) && tile >= 0 && tile < BOARD_SIZE;
}

export function isDestinationCoolingDown(state: GameState, tile: TileIndex): boolean {
  return state.cooldowns.some((cooldown) => cooldown.tile === tile);
}

export function hasImmediateReversal(
  state: GameState,
  pieceId: string,
  destination: TileIndex,
): boolean {
  const restriction = state.reversalRestrictions[state.activePlayer];
  const sourceTile = state.board.findIndex((piece) => piece?.id === pieceId);
  return Boolean(
    restriction?.pieceId === pieceId &&
      restriction.toTile === sourceTile &&
      restriction.fromTile === destination,
  );
}

export function isLegalMove(state: GameState, pieceId: string, destination: TileIndex): boolean {
  return getLegalMovesForPiece(state, pieceId).includes(destination);
}

export function getTileOwner(state: GameState, tile: TileIndex): Player | null {
  return state.board[tile]?.player ?? null;
}
