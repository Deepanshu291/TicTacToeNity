import { runSimulations } from './simulation';

describe('deterministic match simulations', () => {
  it('returns the same results for the same seed', () => {
    expect(runSimulations({ games: 10, seed: 421 })).toEqual(
      runSimulations({ games: 10, seed: 421 }),
    );
  });

  it('finishes a sample set without invalid game states', () => {
    const report = runSimulations({ games: 25, seed: 20261202 });

    expect(report.games).toBe(25);
    expect(report.xWins + report.oWins + report.draws).toBe(25);
    expect(report.invalidStates).toEqual([]);
    expect(report.longestMatchMovementActions).toBeLessThanOrEqual(20);
  });
});
