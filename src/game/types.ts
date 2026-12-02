export const PLAYERS = ['X', 'O'] as const;

export type Player = (typeof PLAYERS)[number];
export type TileIndex = number;
export type GamePhase = 'placement' | 'movement' | 'finished';

export interface Piece {
  readonly id: string;
  readonly player: Player;
}

export interface Cooldown {
  readonly tile: TileIndex;
  readonly owner: Player;
  readonly expiresOnOwnerTurn: number;
}

export interface ReversalRestriction {
  readonly pieceId: string;
  readonly fromTile: TileIndex;
  readonly toTile: TileIndex;
}

export type DrawReason = 'movement-limit' | 'repetition' | 'no-legal-moves';

export type GameOutcome =
  | { readonly type: 'win'; readonly winner: Player }
  | { readonly type: 'draw'; readonly reason: DrawReason };

export interface GameState {
  readonly board: readonly (Piece | null)[];
  readonly activePlayer: Player;
  readonly phase: GamePhase;
  readonly outcome: GameOutcome | null;
  readonly piecesPlaced: Readonly<Record<Player, number>>;
  readonly turnsStarted: Readonly<Record<Player, number>>;
  readonly cooldowns: readonly Cooldown[];
  readonly reversalRestrictions: Readonly<Record<Player, ReversalRestriction | null>>;
  readonly movementCount: number;
  readonly repetitionCounts: Readonly<Record<string, number>>;
}

export type GameErrorCode =
  | 'game-finished'
  | 'wrong-phase'
  | 'wrong-turn'
  | 'invalid-tile'
  | 'occupied-tile'
  | 'piece-not-found'
  | 'opponent-piece'
  | 'cooldown-tile'
  | 'immediate-reversal';

export type GameActionResult =
  | { readonly ok: true; readonly state: GameState }
  | { readonly ok: false; readonly error: GameErrorCode };
