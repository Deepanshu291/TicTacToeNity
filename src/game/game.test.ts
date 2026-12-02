import {
  BOARD_SIZE,
  MOVEMENT_LIMIT,
  PIECES_PER_PLAYER,
  WINNING_COMBINATIONS,
  checkDraw,
  checkWinner,
  createGame,
  getLegalMoves,
  getLegalMovesForPiece,
  getRepetitionSignature,
  movePiece,
  placePiece,
  startNewGame,
} from './index';
import type { GameState, Piece, Player } from './types';

function placeSequence(
  placements: readonly (readonly [Player, number])[],
): GameState {
  let state = createGame();
  for (const [player, tile] of placements) {
    const result = placePiece(state, player, tile);
    if (!result.ok) throw new Error(`Unexpected placement error: ${result.error}`);
    state = result.state;
  }
  return state;
}

function movementState(): GameState {
  return placeSequence([
    ['X', 0], ['O', 3],
    ['X', 1], ['O', 4],
    ['X', 6], ['O', 8],
  ]);
}

describe('game setup and placement', () => {
  it('creates an empty nine-tile game with X to move', () => {
    const state = createGame();

    expect(state.board).toHaveLength(BOARD_SIZE);
    expect(state.board.every((tile) => tile === null)).toBe(true);
    expect(state.activePlayer).toBe('X');
    expect(state.phase).toBe('placement');
    expect(state.piecesPlaced).toEqual({ X: 0, O: 0 });
    expect(startNewGame()).toEqual(createGame());
  });

  it('alternates placement and starts movement after both players place three pieces', () => {
    const state = movementState();

    expect(state.phase).toBe('movement');
    expect(state.activePlayer).toBe('X');
    expect(state.piecesPlaced).toEqual({ X: PIECES_PER_PLAYER, O: PIECES_PER_PLAYER });
    expect(state.board.filter((piece) => piece?.player === 'X')).toHaveLength(3);
    expect(state.board.filter((piece) => piece?.player === 'O')).toHaveLength(3);
    expect(Object.values(state.repetitionCounts)).toEqual([1]);
  });

  it('rejects wrong turns, invalid tiles, and occupied destinations without changing state', () => {
    const initial = createGame();
    expect(placePiece(initial, 'O', 0)).toEqual({ ok: false, error: 'wrong-turn' });
    expect(placePiece(initial, 'X', -1)).toEqual({ ok: false, error: 'invalid-tile' });

    const first = placePiece(initial, 'X', 0);
    if (!first.ok) throw new Error('Expected valid first placement');
    expect(placePiece(first.state, 'O', 0)).toEqual({ ok: false, error: 'occupied-tile' });
    expect(initial.board.every((tile) => tile === null)).toBe(true);
  });

  it('ends placement immediately when X wins', () => {
    const state = placeSequence([
      ['X', 0], ['O', 3],
      ['X', 1], ['O', 4],
      ['X', 2],
    ]);

    expect(state.phase).toBe('finished');
    expect(state.outcome).toEqual({ type: 'win', winner: 'X' });
    expect(placePiece(state, 'O', 5)).toEqual({ ok: false, error: 'game-finished' });
  });
});

describe('winner detection', () => {
  it.each(WINNING_COMBINATIONS)('detects a win across tiles %s', (...tiles) => {
    const board: (Piece | null)[] = Array.from({ length: BOARD_SIZE }, () => null);
    for (const tile of tiles) board[tile] = { id: `X-${tile}`, player: 'X' };
    expect(checkWinner(board)).toBe('X');
  });

  it('detects either player and returns null without a line', () => {
    const xWins: (Piece | null)[] = Array.from({ length: BOARD_SIZE }, () => null);
    xWins[0] = { id: 'O-1', player: 'O' };
    xWins[1] = { id: 'O-2', player: 'O' };
    xWins[2] = { id: 'O-3', player: 'O' };
    expect(checkWinner(xWins)).toBe('O');
    expect(checkWinner(createGame().board)).toBeNull();
  });
});

describe('movement, cooldown, and reversal rules', () => {
  it('allows any empty tile and protects opponent and occupied pieces', () => {
    const state = movementState();
    expect(getLegalMovesForPiece(state, 'X-1')).toEqual([2, 5, 7]);
    expect(movePiece(state, 'X', 'O-1', 2)).toEqual({ ok: false, error: 'opponent-piece' });
    expect(movePiece(state, 'X', 'missing-piece', 2)).toEqual({ ok: false, error: 'piece-not-found' });
    expect(movePiece(state, 'X', 'X-1', 4)).toEqual({ ok: false, error: 'occupied-tile' });
    expect(movePiece(state, 'X', 'X-1', 9)).toEqual({ ok: false, error: 'invalid-tile' });
  });

  it('creates cooldown on the vacated tile and expires it at its owner next turn', () => {
    const firstMove = movePiece(movementState(), 'X', 'X-3', 7);
    if (!firstMove.ok) throw new Error('Expected X movement to succeed');

    expect(firstMove.state.cooldowns).toEqual([
      { tile: 6, owner: 'X', expiresOnOwnerTurn: firstMove.state.turnsStarted.X + 1 },
    ]);
    expect(movePiece(firstMove.state, 'O', 'O-1', 6)).toEqual({ ok: false, error: 'cooldown-tile' });

    const oMove = movePiece(firstMove.state, 'O', 'O-1', 5);
    if (!oMove.ok) throw new Error('Expected O movement to succeed');
    expect(oMove.state.activePlayer).toBe('X');
    expect(oMove.state.cooldowns.some(({ tile, owner }) => tile === 6 && owner === 'X')).toBe(false);
    expect(oMove.state.cooldowns.some(({ tile, owner }) => tile === 3 && owner === 'O')).toBe(true);

    const xNextMove = movePiece(oMove.state, 'X', 'X-2', 6);
    if (!xNextMove.ok) throw new Error('Expected X second movement to succeed');
    expect(xNextMove.state.activePlayer).toBe('O');
    expect(xNextMove.state.cooldowns.some(({ tile, owner }) => tile === 3 && owner === 'O')).toBe(false);
    expect(xNextMove.state.cooldowns.some(({ tile, owner }) => tile === 1 && owner === 'X')).toBe(true);
  });

  it('blocks immediate reversal of the same permanent piece, but permits another piece', () => {
    const firstMove = movePiece(movementState(), 'X', 'X-3', 7);
    if (!firstMove.ok) throw new Error('Expected X movement to succeed');
    const oMove = movePiece(firstMove.state, 'O', 'O-1', 2);
    if (!oMove.ok) throw new Error('Expected O movement to succeed');

    expect(movePiece(oMove.state, 'X', 'X-3', 6)).toEqual({
      ok: false,
      error: 'immediate-reversal',
    });

    const differentPieceMove = movePiece(oMove.state, 'X', 'X-2', 6);
    if (!differentPieceMove.ok) throw new Error('Expected a different piece to move');
    expect(differentPieceMove.state.reversalRestrictions.X).toEqual({
      pieceId: 'X-2',
      fromTile: 1,
      toTile: 6,
    });
  });

  it('rejects movement during placement and rejects movement after the game ends', () => {
    const initial = createGame();
    expect(movePiece(initial, 'X', 'X-1', 2)).toEqual({ ok: false, error: 'wrong-phase' });
    const won = placeSequence([
      ['X', 0], ['O', 3], ['X', 1], ['O', 4], ['X', 2],
    ]);
    expect(movePiece(won, 'O', 'O-1', 5)).toEqual({ ok: false, error: 'game-finished' });
  });
});

describe('draw rules and repetition signatures', () => {
  it('draws after the twentieth successful movement when it is not a win', () => {
    const state = { ...movementState(), movementCount: MOVEMENT_LIMIT - 1 };
    const result = movePiece(state, 'X', 'X-3', 7);

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.state.outcome).toEqual({ type: 'draw', reason: 'movement-limit' });
  });

  it('prioritizes a winning movement over the movement-limit draw', () => {
    const initialState = placeSequence([
      ['X', 3], ['O', 0],
      ['X', 4], ['O', 1],
      ['X', 6], ['O', 8],
    ]);
    const xMove = movePiece({ ...initialState, movementCount: MOVEMENT_LIMIT - 2 }, 'X', 'X-1', 5);
    if (!xMove.ok) throw new Error('Expected X movement to succeed');
    const result = movePiece(xMove.state, 'O', 'O-3', 2);

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.state.outcome).toEqual({ type: 'win', winner: 'O' });
  });

  it('draws on the third occurrence of a complete state', () => {
    const state = movementState();
    const firstPass = movePiece(state, 'X', 'X-3', 7);
    if (!firstPass.ok) throw new Error('Expected movement to succeed');
    const repeatedSignature = getRepetitionSignature(firstPass.state);
    const withTwoPriorOccurrences: GameState = {
      ...state,
      repetitionCounts: { ...state.repetitionCounts, [repeatedSignature]: 2 },
    };

    const result = movePiece(withTwoPriorOccurrences, 'X', 'X-3', 7);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.state.outcome).toEqual({ type: 'draw', reason: 'repetition' });
  });

  it('does not include the movement counter in a repetition signature', () => {
    const state = movementState();
    expect(getRepetitionSignature(state)).toBe(
      getRepetitionSignature({ ...state, movementCount: 19 }),
    );
  });

  it('draws when the active player has no legal destinations', () => {
    const state = movementState();
    const noMoves: GameState = {
      ...state,
      cooldowns: [
        { tile: 2, owner: 'X', expiresOnOwnerTurn: state.turnsStarted.X + 1 },
        { tile: 5, owner: 'O', expiresOnOwnerTurn: state.turnsStarted.O + 1 },
        { tile: 7, owner: 'X', expiresOnOwnerTurn: state.turnsStarted.X + 1 },
      ],
    };
    expect(getLegalMoves(noMoves)).toEqual([]);
    expect(checkDraw(noMoves)).toEqual({ type: 'draw', reason: 'no-legal-moves' });
  });
});
