import {
  BOARD_SIZE,
  MOVEMENT_LIMIT,
  PIECES_PER_PLAYER,
  WINNING_COMBINATIONS,
} from './constants';
import { getLegalMovesForPiece } from './movement';
import { checkWinner } from './winning';
import { createGame } from './state';
import { movePiece, placePiece } from './transitions';
import type { DrawReason, GameState, Player, TileIndex } from './types';

export const SIMULATION_STRATEGIES = [
  'seeded-random',
  'center-first',
  'corner-first',
  'edge-first',
  'tactical',
] as const;

export type SimulationStrategy = (typeof SIMULATION_STRATEGIES)[number];

interface CandidateAction {
  readonly pieceId: string | null;
  readonly tile: TileIndex;
}

export interface SimulationSummary {
  readonly games: number;
  readonly xWins: number;
  readonly oWins: number;
  readonly draws: number;
  readonly averageMovementActions: number;
  readonly longestMatchMovementActions: number;
  readonly drawReasons: Readonly<Record<DrawReason, number>>;
  readonly invalidStates: readonly string[];
}

export interface SimulationOptions {
  readonly games?: number;
  readonly seed?: number;
}

const TILE_PRIORITIES: Readonly<Record<Exclude<SimulationStrategy, 'seeded-random' | 'tactical'>, readonly TileIndex[]>> = {
  'center-first': [4, 0, 2, 6, 8, 1, 3, 5, 7],
  'corner-first': [0, 2, 6, 8, 4, 1, 3, 5, 7],
  'edge-first': [1, 3, 5, 7, 0, 2, 6, 8, 4],
};

export function runSimulations(options: SimulationOptions = {}): SimulationSummary {
  const games = options.games ?? 200;
  const baseSeed = options.seed ?? 20261202;
  if (!Number.isInteger(games) || games < 1) {
    throw new RangeError('Simulation game count must be a positive integer.');
  }

  const totals = {
    xWins: 0,
    oWins: 0,
    draws: 0,
    movementActions: 0,
    longestMatchMovementActions: 0,
    drawReasons: {
      'movement-limit': 0,
      repetition: 0,
      'no-legal-moves': 0,
    } satisfies Record<DrawReason, number>,
  };
  const invalidStates: string[] = [];

  for (let gameNumber = 0; gameNumber < games; gameNumber += 1) {
    const xStrategy = SIMULATION_STRATEGIES[gameNumber % SIMULATION_STRATEGIES.length];
    const oStrategy = SIMULATION_STRATEGIES[
      Math.floor(gameNumber / SIMULATION_STRATEGIES.length) % SIMULATION_STRATEGIES.length
    ];
    const gameSeed = (baseSeed + Math.imul(gameNumber + 1, 0x9e3779b9)) >>> 0;
    const game = simulateGame(gameNumber, xStrategy, oStrategy, gameSeed);

    if (game.invalidState) {
      invalidStates.push(game.invalidState);
      continue;
    }

    if (game.outcome?.type === 'win') {
      if (game.outcome.winner === 'X') totals.xWins += 1;
      else totals.oWins += 1;
    } else if (game.outcome?.type === 'draw') {
      totals.draws += 1;
      totals.drawReasons[game.outcome.reason] += 1;
    } else {
      invalidStates.push(`Game ${gameNumber + 1}: match ended without an outcome.`);
      continue;
    }

    totals.movementActions += game.movementActions;
    totals.longestMatchMovementActions = Math.max(
      totals.longestMatchMovementActions,
      game.movementActions,
    );
  }

  const completedGames = games - invalidStates.length;
  return {
    games,
    xWins: totals.xWins,
    oWins: totals.oWins,
    draws: totals.draws,
    averageMovementActions: completedGames === 0 ? 0 : totals.movementActions / completedGames,
    longestMatchMovementActions: totals.longestMatchMovementActions,
    drawReasons: totals.drawReasons,
    invalidStates,
  };
}

function simulateGame(
  gameNumber: number,
  xStrategy: SimulationStrategy,
  oStrategy: SimulationStrategy,
  seed: number,
): { readonly outcome: GameState['outcome']; readonly movementActions: number; readonly invalidState: string | null } {
  let state = createGame();
  const random = createRandom(seed);
  let actionNumber = 0;

  while (state.phase !== 'finished') {
    actionNumber += 1;
    if (actionNumber > PIECES_PER_PLAYER * 2 + MOVEMENT_LIMIT) {
      return {
        outcome: null,
        movementActions: state.movementCount,
        invalidState: `Game ${gameNumber + 1}: exceeded the maximum possible successful actions.`,
      };
    }

    const issue = validateState(state, gameNumber, actionNumber);
    if (issue) return { outcome: null, movementActions: state.movementCount, invalidState: issue };

    const strategy = state.activePlayer === 'X' ? xStrategy : oStrategy;
    const action = chooseAction(state, strategy, random);
    if (!action) {
      return {
        outcome: null,
        movementActions: state.movementCount,
        invalidState: `Game ${gameNumber + 1}, action ${actionNumber}: no action was available before a terminal state.`,
      };
    }

    const result = state.phase === 'placement'
      ? placePiece(state, state.activePlayer, action.tile)
      : movePiece(state, state.activePlayer, action.pieceId ?? '', action.tile);
    if (!result.ok) {
      return {
        outcome: null,
        movementActions: state.movementCount,
        invalidState: `Game ${gameNumber + 1}, action ${actionNumber}: engine rejected generated action (${result.error}).`,
      };
    }

    state = result.state;
  }

  const finalIssue = validateState(state, gameNumber, actionNumber);
  return {
    outcome: state.outcome,
    movementActions: state.movementCount,
    invalidState: finalIssue,
  };
}

function chooseAction(
  state: GameState,
  strategy: SimulationStrategy,
  random: () => number,
): CandidateAction | null {
  if (state.phase === 'placement') {
    const availableTiles = state.board.flatMap((piece, tile) => piece === null ? [tile] : []);
    const tile = chooseTile(state, availableTiles, strategy, random);
    return tile === null ? null : { pieceId: null, tile };
  }

  const moves = state.board.flatMap((piece) => {
    if (piece?.player !== state.activePlayer) return [];
    return getLegalMovesForPiece(state, piece.id).map((tile) => ({ pieceId: piece.id, tile }));
  });
  return chooseMove(state, moves, strategy, random);
}

function chooseTile(
  state: GameState,
  tiles: readonly TileIndex[],
  strategy: SimulationStrategy,
  random: () => number,
): TileIndex | null {
  if (tiles.length === 0) return null;
  if (strategy === 'seeded-random') return tiles[Math.floor(random() * tiles.length)];
  if (strategy !== 'tactical') return byTilePriority(tiles, TILE_PRIORITIES[strategy]);

  const player = state.activePlayer;
  const threatsToBlock = new Set(getWinningTiles(state.board, otherPlayer(player)));
  const scored = tiles.map((tile) => {
    const board = state.board.slice();
    board[tile] = { id: `${player}-${state.piecesPlaced[player] + 1}`, player };
    const score = (checkWinner(board) === player ? 10000 : 0) +
      (threatsToBlock.has(tile) ? 1000 : 0) + centerScore(tile);
    return { tile, score };
  });
  return chooseHighest(scored, random).tile;
}

function chooseMove(
  state: GameState,
  moves: readonly CandidateAction[],
  strategy: SimulationStrategy,
  random: () => number,
): CandidateAction | null {
  if (moves.length === 0) return null;
  if (strategy === 'seeded-random') return moves[Math.floor(random() * moves.length)];
  if (strategy !== 'tactical') {
    const orderedTiles = TILE_PRIORITIES[strategy];
    return [...moves].sort((left, right) =>
      orderedTiles.indexOf(left.tile) - orderedTiles.indexOf(right.tile),
    )[0];
  }

  const player = state.activePlayer;
  const threatsToBlock = new Set(getWinningTiles(state.board, otherPlayer(player)));
  const scored = moves.map((move) => {
    const sourceTile = state.board.findIndex((piece) => piece?.id === move.pieceId);
    const piece = state.board[sourceTile];
    const board = state.board.slice();
    board[sourceTile] = null;
    board[move.tile] = piece;
    const score = (checkWinner(board) === player ? 10000 : 0) +
      (threatsToBlock.has(move.tile) ? 1000 : 0) +
      centerScore(move.tile) +
      lineProgress(board, player);
    return { move, score };
  });
  return chooseHighest(scored, random).move;
}

function chooseHighest<T extends { readonly score: number }>(
  candidates: readonly T[],
  random: () => number,
): T {
  const highestScore = Math.max(...candidates.map(({ score }) => score));
  const tied = candidates.filter(({ score }) => score === highestScore);
  return tied[Math.floor(random() * tied.length)];
}

function byTilePriority(tiles: readonly TileIndex[], priority: readonly TileIndex[]): TileIndex {
  return [...tiles].sort((left, right) => priority.indexOf(left) - priority.indexOf(right))[0];
}

function getWinningTiles(
  board: GameState['board'],
  player: Player,
): readonly TileIndex[] {
  return board.flatMap((piece, tile) => {
    if (piece !== null) return [];
    const candidate = board.slice();
    candidate[tile] = { id: `${player}-threat`, player };
    return checkWinner(candidate) === player ? [tile] : [];
  });
}

function lineProgress(board: GameState['board'], player: Player): number {
  return WINNING_COMBINATIONS.reduce((total, line) => {
    const ownPieces = line.filter((tile) => board[tile]?.player === player).length;
    const blocked = line.some((tile) => board[tile]?.player === otherPlayer(player));
    return total + (blocked ? 0 : ownPieces * ownPieces);
  }, 0);
}

function centerScore(tile: TileIndex): number {
  return tile === 4 ? 4 : [0, 2, 6, 8].includes(tile) ? 2 : 1;
}

function validateState(state: GameState, gameNumber: number, actionNumber: number): string | null {
  const prefix = `Game ${gameNumber + 1}, action ${actionNumber}`;
  if (state.board.length !== BOARD_SIZE) return `${prefix}: board has ${state.board.length} tiles.`;

  const ids = state.board.flatMap((piece) => piece ? [piece.id] : []);
  if (new Set(ids).size !== ids.length) return `${prefix}: duplicate permanent piece IDs found.`;

  for (const player of ['X', 'O'] as const) {
    const boardCount = state.board.filter((piece) => piece?.player === player).length;
    if (boardCount !== state.piecesPlaced[player]) {
      return `${prefix}: ${player} has ${boardCount} pieces on the board but ${state.piecesPlaced[player]} recorded.`;
    }
    if (boardCount > PIECES_PER_PLAYER) return `${prefix}: ${player} exceeded the piece limit.`;
  }

  if (state.movementCount < 0 || state.movementCount > MOVEMENT_LIMIT) {
    return `${prefix}: movement count ${state.movementCount} is outside the allowed range.`;
  }

  const cooldownTiles = new Set<TileIndex>();
  for (const cooldown of state.cooldowns) {
    if (!Number.isInteger(cooldown.tile) || cooldown.tile < 0 || cooldown.tile >= BOARD_SIZE) {
      return `${prefix}: cooldown has invalid tile ${cooldown.tile}.`;
    }
    if (state.board[cooldown.tile] !== null) return `${prefix}: cooldown tile ${cooldown.tile} is occupied.`;
    if (cooldownTiles.has(cooldown.tile)) return `${prefix}: duplicate cooldown on tile ${cooldown.tile}.`;
    if (cooldown.expiresOnOwnerTurn <= state.turnsStarted[cooldown.owner]) {
      return `${prefix}: expired cooldown for ${cooldown.owner} remained active.`;
    }
    cooldownTiles.add(cooldown.tile);
  }

  if (
    state.phase === 'movement' &&
    (state.piecesPlaced.X !== PIECES_PER_PLAYER || state.piecesPlaced.O !== PIECES_PER_PLAYER)
  ) {
    return `${prefix}: movement phase began before all pieces were placed.`;
  }
  if (state.phase === 'finished' && state.outcome === null) {
    return `${prefix}: finished game has no outcome.`;
  }
  if (state.phase !== 'finished' && state.outcome !== null) {
    return `${prefix}: active game has a terminal outcome.`;
  }
  if (state.outcome?.type === 'draw' && checkWinner(state.board) !== null) {
    return `${prefix}: a draw was recorded despite a winning line.`;
  }

  return null;
}

function otherPlayer(player: Player): Player {
  return player === 'X' ? 'O' : 'X';
}

function createRandom(initialSeed: number): () => number {
  let seed = initialSeed >>> 0;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
}

