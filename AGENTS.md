# AGENTS.md
# Codex Development Instructions

## 1. Project Identity

Project: Three in a Row

A tactical two-player Tic-Tac-Toe game featuring:
- Three pieces per player.
- Initial placement phase.
- Continuous piece movement.
- Temporary tile cooldowns.
- Winning through three pieces in a straight line.

Target platform:
- Android first.
- iOS later.

Version 1:
- Offline.
- Local two-player.
- No backend.
- No authentication.
- No online multiplayer.

The complete product specification is available in `docs/PRD.md`.

**Always read and follow `docs/PRD.md` before implementing game-related functionality.**

---

## 2. Technology Stack

Use the following stack:

- Expo.
- React Native.
- TypeScript.
- Expo Router.
- Zustand.
- React Native Reanimated.
- AsyncStorage.
- Jest.
- React Native Testing Library.

Use Expo-compatible dependency versions.

Prefer:
`npx expo install <package>`

Do not install unnecessary dependencies.

Do not introduce a backend in V1.

---

## 3. Architectural Principles

Follow feature-based architecture.

Separate the application into:

1. Core game engine.
2. UI features.
3. Application state.
4. Local persistence.
5. Theme and presentation.

### Game Engine

The game engine must:

- Use pure TypeScript.
- Be independent of React Native.
- Be independent of Zustand.
- Contain all game rules.
- Use immutable state transitions.
- Have deterministic outputs.
- Be comprehensively unit tested.

Never implement game rules directly inside React components.

### State Management

Zustand is responsible for:

- Exposing current game state.
- Coordinating game actions.
- Updating the UI.
- Managing application-level interactions.

Zustand must call the game engine instead of implementing its own game logic.

### UI

UI components are responsible for:

- Rendering the board.
- Displaying symbols.
- Player selection.
- Displaying legal destinations.
- Displaying cooldown states.
- Showing game results.
- Animations and interactions.

The UI must never decide whether a move is valid.

### Persistence

Use AsyncStorage for local settings and completed match history.

Keep persistence independent from the game engine.

Validate persisted data before restoring it.

---

## 4. Mandatory Game Rules

These rules are authoritative.

### Board

- Exactly 9 tiles.
- 3 rows and 3 columns.
- Internal indexes: 0–8.
- Display labels: 1–9.

### Players

- Player X.
- Player O.
- Exactly three pieces per player.

### Placement Phase

- Players alternate placing pieces.
- Each player places exactly three pieces unless someone wins earlier.
- Once all six pieces have been placed, movement phase begins.
- Occupied tiles cannot be selected.

### Movement Phase

- A player selects one of their pieces.
- A player selects any legal empty tile.
- Adjacent movement is not required.
- Exactly one piece moves per turn.
- Players cannot create or remove pieces.

### Cooldown

When a piece moves:

1. Its previous tile becomes unavailable to both players.
2. The cooldown belongs to the player who created it.
3. The cooldown expires at the beginning of that player's next turn.
4. Cooldown expiration happens before piece selection.
5. The destination remains occupied normally.
6. A tile enters cooldown only when a piece leaves it.

Use explicit cooldown expiration counters.

Do not use timers or wall-clock time for cooldown logic.

### Immediate Reversal

A player cannot immediately move the same piece back to its previous position on that player's next movement turn.

Moving a different piece replaces the previous movement restriction.

Track permanent piece IDs.

### Winning

Check all eight combinations:

Horizontal:
- 0,1,2
- 3,4,5
- 6,7,8

Vertical:
- 0,3,6
- 1,4,7
- 2,5,8

Diagonal:
- 0,4,8
- 2,4,6

Check immediately after every successful placement or movement.

### Draw

The game ends in a draw when:

- 20 successful movement actions have been completed without a winner.
- An identical eligible complete game state occurs three times.
- The active player has no legal moves.

Winning always takes priority over a draw.

The repetition signature must contain:

- Board.
- Active player.
- Cooldown positions.
- Cooldown owners.
- Remaining cooldown duration.
- Immediate reversal restriction state.

Do not include cumulative movement count in the repetition signature.

---

## 5. TypeScript Standards

- Enable strict TypeScript.
- Avoid `any`.
- Avoid unnecessary type assertions.
- Use explicit interfaces and types.
- Use discriminated unions where appropriate.
- Prefer readonly data where practical.
- Use immutable state updates.
- Keep functions small and testable.
- Use meaningful variable and function names.
- Handle invalid actions explicitly.
- Never silently ignore unexpected game states.

Do not duplicate game constants.

Centralize:
- Board size.
- Piece limits.
- Winning combinations.
- Movement limits.
- Cooldown configuration.

---

## 6. Game Engine API

Maintain a clear public API.

Recommended methods:

- createGame()
- placePiece()
- movePiece()
- getLegalMoves()
- checkWinner()
- checkDraw()
- startNewGame()

Additional internal functions may be created when necessary.

Keep internal implementation details private.

---

## 7. Testing Policy

Every gameplay feature requires tests.

Before considering a task complete:

1. Run relevant unit tests.
2. Run the full test suite when practical.
3. Run TypeScript type checking.
4. Run Expo diagnostics when applicable.
5. Fix regressions before proceeding.

Never claim tests passed without executing them.

Test cooldown timing carefully.

Test both X and O.

Test boundary conditions and invalid actions.

Do not delete existing tests merely to make a build pass.

---

## 8. UI and Design Standards

Use a consistent design system.

Recommended visual direction:

- Dark navy or charcoal background.
- Blue X.
- Gold O.
- Rounded board tiles.
- Clear typography.
- Subtle shadows.
- Restrained glow.
- Smooth animations.

Ensure:

- Responsive layouts.
- Android back-button handling.
- Safe-area support.
- Accessible touch targets.
- Accessibility labels.
- Good contrast.
- No unnecessary screen clutter.

Do not use animations to conceal game state changes.

Game state must remain correct even if an animation is interrupted.

---

## 9. Performance Standards

- Avoid unnecessary component re-renders.
- Use stable callbacks where appropriate.
- Avoid expensive calculations in render functions.
- Keep board rendering lightweight.
- Avoid excessive animation loops.
- Do not introduce unnecessary global state.
- Ensure smooth interactions on mid-range Android devices.

---

## 10. Future Multiplayer Compatibility

Do not implement multiplayer in V1.

However:

- Keep game rules independent of transport.
- Use permanent piece IDs.
- Use explicit game actions.
- Keep game state serializable.
- Avoid relying on local device time for gameplay rules.
- Keep persistence separate from game rules.
- Avoid directly coupling UI components to local storage.

Future multiplayer should use server-authoritative validation.

Never trust client-submitted game states in a future online implementation.

---

## 11. Codex Workflow

Before starting a task:

1. Inspect the existing repository.
2. Read AGENTS.md.
3. Read relevant sections of docs/PRD.md.
4. Understand existing implementation.
5. Identify affected modules.
6. Prepare a short implementation plan.

While implementing:

- Modify only relevant files.
- Preserve existing functionality.
- Follow established naming conventions.
- Avoid unnecessary refactoring.
- Do not invent dependencies or APIs.
- Do not replace working implementations without justification.

After implementing:

1. Run relevant tests.
2. Run type checking.
3. Check for regressions.
4. Review modified files.
5. Summarize changes.

For every completed task, report:

- What was implemented.
- Files created or modified.
- Dependencies added.
- Commands executed.
- Tests executed.
- Test results.
- Outstanding issues.

If requirements conflict, follow this priority:

1. Explicit mandatory rules in AGENTS.md.
2. Product requirements in docs/PRD.md.
3. Existing tested architecture.
4. Task-specific implementation requests.

If a requirement is ambiguous, ask for clarification rather than inventing new gameplay rules.

---

## 12. Completion Definition

A task is complete only when:

- Implementation follows the PRD.
- Architecture remains maintainable.
- TypeScript checks pass.
- Relevant tests pass.
- No known critical regression is introduced.
- Documentation is updated when necessary.

Do not mark incomplete work as complete.
