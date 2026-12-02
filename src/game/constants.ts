import type { TileIndex } from './types';

export const BOARD_SIZE = 9;
export const PIECES_PER_PLAYER = 3;
export const MOVEMENT_LIMIT = 20;
export const REPETITION_LIMIT = 3;

export const WINNING_COMBINATIONS: readonly (readonly TileIndex[])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
