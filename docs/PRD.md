# Product Requirements Document (PRD)
# Three in a Row — Tactical Tic-Tac-Toe

**Version:** 1.0  
**Status:** Approved for Development  
**Platform:** Android first, iOS later  
**Framework:** Expo + React Native + TypeScript  
**Development Agent:** OpenAI Codex

---

## 1. Product Overview

Three in a Row is a two-player tactical board game inspired by traditional Tic-Tac-Toe.

Unlike traditional Tic-Tac-Toe, players cannot continuously place new pieces. Each player has exactly three pieces. After placing all three pieces, players must reposition their existing pieces to create a winning combination.

The game introduces a temporary tile cooldown mechanic. Whenever a player moves a piece, the tile that the piece vacated becomes temporarily unavailable to both players. The cooldown expires at the beginning of the turn of the player who created it.

This mechanic encourages strategic positioning, tactical blocking, planning and prediction.

### Product Vision

Create a simple-to-learn but strategically engaging board game where every move matters and matches remain short.

### Core Design Philosophy

- Simple rules, interesting decisions.
- Short competitive matches.
- No unnecessary mechanics.
- Clear visual feedback.
- Fair and deterministic gameplay.
- Offline-first architecture.
- Future online multiplayer compatibility.

---

## 2. Goals and Objectives

### Primary Goals

1. Develop a fully functional 3×3 tactical board game.
2. Support two players playing on the same Android device.
3. Implement placement and movement phases.
4. Introduce the temporary tile cooldown mechanic.
5. Prevent repetitive movement patterns.
6. Minimize unnecessary draws and excessively long matches.
7. Provide smooth animations and intuitive interactions.
8. Maintain an architecture suitable for future online multiplayer.

### Non-Goals for V1

The following features are explicitly excluded:

- Online multiplayer.
- User registration and authentication.
- Matchmaking.
- Leaderboards.
- AI opponents.
- In-app purchases.
- Advertising.
- Cloud synchronization.
- Social features.
- Multiple boards or special power-ups.

---

## 3. Target Audience

- Casual mobile gamers.
- Players who enjoy strategic board games.
- Friends and family playing locally.
- Players looking for short competitive matches.

The game should be easy to understand without requiring players to read a lengthy manual.

---

## 4. Technology Stack

| Layer | Technology |
|---|---|
| Mobile framework | Expo + React Native |
| Language | TypeScript |
| Navigation | Expo Router |
| State management | Zustand |
| Animation | React Native Reanimated |
| Graphics | React Native Views and SVG when necessary |
| Local persistence | AsyncStorage |
| Testing | Jest + React Native Testing Library |
| Build | EAS Build |
| Development agent | OpenAI Codex |

Use Expo-compatible dependency versions. Prefer `npx expo install` for Expo-managed native dependencies.

---

## 5. Game Configuration

| Property | Value |
|---|---|
| Board size | 3×3 |
| Total tiles | 9 |
| Players | 2 |
| Player symbols | X and O |
| Pieces per player | 3 |
| Total pieces | 6 |
| Initial placement | 3 pieces per player |
| Movement limit | 20 successful movement turns |
| Repetition limit | Third occurrence of an identical eligible state |
| Winning condition | Three pieces in a straight line |

The board uses zero-based internal indices from 0 to 8. UI labels display positions 1 to 9.

### Winning Combinations

The game supports eight winning combinations:

- Horizontal: [0,1,2], [3,4,5], [6,7,8]
- Vertical: [0,3,6], [1,4,7], [2,5,8]
- Diagonal: [0,4,8], [2,4,6]

A win is detected immediately after a successful placement or movement.

---

## 6. Core Gameplay

### 6.1 Placement Phase

The game starts with an empty board.

Players alternate turns:

1. X places a piece.
2. O places a piece.
3. X places another piece.
4. O places another piece.
5. X places the third piece.
6. O places the third piece.

The game checks for a winning combination after every placement.

If a player wins during placement, the game ends immediately.

Once both players have placed all three pieces, the game transitions to the movement phase.

### 6.2 Movement Phase

After placement:

1. The active player selects one of their own pieces.
2. The game highlights all legal destinations.
3. The player selects an available empty tile.
4. The piece moves to that destination.
5. The previous tile enters cooldown.
6. The game checks for a winning combination.
7. The next player's turn begins.

Players can move to any legal empty tile. Adjacent movement is not required.

Players cannot create, remove or duplicate pieces.

### 6.3 Movement Restrictions

A move is invalid if:

- The game has already ended.
- It is not the player's turn.
- The selected piece belongs to the opponent.
- The destination is outside the board.
- The destination is occupied.
- The destination is in cooldown.
- The movement violates the immediate reversal restriction.

A player must move exactly one piece per movement turn.

Passing is not allowed.

---

## 7. Cooldown System

The cooldown system is the defining mechanic of the game.

### 7.1 Cooldown Creation

When a player moves a piece, its previous tile becomes temporarily unavailable to both players.

Example:

X moves from tile 9 to tile 3.

Result:

- Tile 3 contains X.
- Tile 9 becomes unavailable to both players.
- O cannot select tile 9 during its next turn.
- The cooldown expires at the beginning of X's next turn.

### 7.2 Cooldown Expiration

Cooldown belongs to the player who created it.

It expires when that player's next turn begins.

Example:

| Event | Tile 9 |
|---|---|
| X moves 9 → 3 | Locked |
| O starts and completes turn | Locked |
| X's next turn begins | Unlocked |

Cooldown expiration must occur at the beginning of the owner's next turn, before the player selects a piece.

### 7.3 Cooldown Data Model

Each cooldown should contain:

- Tile index.
- Player who created the cooldown.
- Expiration turn counter.

Suggested structure:

```typescript
interface Cooldown {
  tile: number;
  owner: Player;
  expiresOnOwnerTurn: number;
}
```

Cooldowns must be managed by the game engine, never independently by UI components.

### 7.4 Important Restrictions

- An occupied tile does not need a cooldown.
- A destination tile does not receive a cooldown merely because a piece enters it.
- A tile receives cooldown only when a piece leaves it.
- An expired tile becomes available to both players.
- A tile cannot be selected while its cooldown is active.

---

## 8. Immediate Reversal Prevention

To prevent repetitive movement:

A player cannot immediately move the same piece back to the tile it occupied before its previous movement.

Example:

- X moves piece A from tile 9 to tile 3.
- On X's next turn, X cannot move piece A from tile 3 back to tile 9.
- X can move another eligible piece.
- Once X makes a subsequent movement, the previous reversal restriction is replaced by the new movement history.

This rule applies to the same piece, not to every piece belonging to that player.

The game engine must track permanent piece IDs rather than treating a tile index as a piece identity.

---

## 9. Draw Conditions

A game ends in a draw when any of the following occurs:

### 9.1 Movement Limit

A maximum of 20 successful movement actions is allowed after the placement phase.

The counter measures individual player moves, not complete rounds.

The twentieth successful movement is applied and checked for a win first. If there is no winner, the game ends in a draw.

### 9.2 Repeated Game State

Draw the game when the same eligible complete game state occurs three times.

The repetition signature must include:

- Board positions.
- Current player.
- Active cooldown tiles.
- Cooldown owner and remaining duration.
- Immediate reversal restriction state.

Do not include the cumulative movement counter in the repetition signature, because doing so would prevent otherwise identical states from being recognized.

Normalize cooldown expiration into remaining turns when generating the repetition signature.

### 9.3 No Legal Moves

If the active player has no legal movement, the game ends in a draw.

The UI must explain the reason.

### 9.4 Win Takes Priority

A winning move always takes priority over movement-limit or repetition draw detection.

---

## 10. Application Screens

### 10.1 Home Screen

Elements:

- Game logo.
- Game title.
- Play Local Game button.
- Statistics button.
- Settings button.
- Rules and How to Play section.

### 10.2 Game Screen

Elements:

- 3×3 interactive board.
- Player X indicator.
- Player O indicator.
- Current player indicator.
- Placement progress.
- Movement phase indicator.
- Cooldown indicators.
- Legal destination highlights.
- Movement counter.
- Restart option.
- Pause or exit option.

### 10.3 Result Screen

Elements:

- Winner or draw message.
- Match duration.
- Total movement count.
- Play Again button.
- Home button.

### 10.4 Statistics Screen

Track:

- Total games.
- X wins.
- O wins.
- Draws.
- Average match duration.
- Total successful movements.

Statistics are stored locally.

### 10.5 Settings Screen

Include:

- Sound effects toggle.
- Haptic feedback toggle.
- Theme preference if supported.
- Reset statistics option.
- Rules reference.

---

## 11. User Experience Requirements

### Visual Style

Use a modern, minimal and premium board-game interface.

Recommended direction:

- Dark navy or charcoal background.
- Blue X symbol.
- Gold O symbol.
- Rounded tiles.
- Subtle shadows.
- Clear typography.
- Restrained glow effects.
- Smooth transitions.

Avoid excessive visual effects that reduce board readability.

### Board Interaction

During placement:

- Tap an empty tile to place a piece.

During movement:

- First tap an owned piece.
- Highlight legal destinations.
- Tap a highlighted tile to move.
- Allow deselection by tapping the selected piece again.
- Clearly communicate invalid actions.

### Cooldown Visualization

Cooldown tiles should visually appear unavailable.

Use:

- Reduced opacity.
- A lock or cooldown symbol.
- Subtle timer animation.
- Clear accessibility labels.

Do not rely only on color to communicate tile availability.

### Turn Instructions

Display contextual instructions:

- "X: Place your piece."
- "O: Place your piece."
- "Select one of your pieces."
- "Choose an available destination."
- "Tile cooling down."
- "X wins!"
- "Draw!"

---

## 12. Architecture Requirements

Use feature-based architecture with a separate pure TypeScript game engine.

Core modules:

- Game types.
- Game constants.
- Initial state.
- Placement engine.
- Movement engine.
- Cooldown engine.
- Winning detection.
- Draw detection.
- Game state transitions.

Architectural rules:

1. The game engine must not import React Native.
2. The game engine must not import Zustand.
3. Game rules must not be implemented in UI components.
4. Zustand coordinates application state and UI updates.
5. UI components must consume validated game state.
6. Storage must be independent of game rules.
7. Use immutable state transitions.
8. Use permanent piece IDs.
9. Keep game logic deterministic.
10. Design interfaces that can support a future online game session.

---

## 13. Local Persistence

Use AsyncStorage for:

- User settings.
- Completed match statistics.
- Match history.
- Optional unfinished local game recovery.

Persistence must never change game rules.

Store completed matches as historical records rather than relying on the current game state to calculate all statistics.

Validate persisted data before restoring it.

---

## 14. Testing Requirements

### Unit Tests

Test:

- Initial game state.
- Alternating placement.
- Maximum three pieces per player.
- Transition to movement phase.
- Legal and illegal movements.
- Opponent piece protection.
- Occupied destination protection.
- Cooldown creation.
- Cooldown expiration.
- Immediate reversal prevention.
- All eight winning combinations.
- Movement limit.
- Repetition detection.
- No legal moves.
- Win priority over draw.

### Integration Tests

Test:

- Complete placement sequence.
- Complete movement sequence.
- X winning during placement.
- O winning during movement.
- Cooldown lifecycle across multiple turns.
- Draw due to movement limit.
- Draw due to repetition.
- Restart and rematch.
- Statistics updates after completed matches.

### UI Tests

Test:

- Board rendering.
- Player selection.
- Legal destination highlighting.
- Cooldown appearance.
- Result modal.
- Restart interaction.

### Acceptance Criteria

V1 is complete when:

- All game rules work correctly.
- Two players can finish a match on one device.
- Invalid moves cannot modify game state.
- Cooldowns expire at the correct time.
- Every win and draw condition is detected.
- The application works offline.
- Statistics persist across application restarts.
- No critical gameplay bugs remain.
- Android release build can be generated.

---

## 15. Future Roadmap

### V1 — Local Game

- Android application.
- Local two-player gameplay.
- Placement and movement phases.
- Cooldown system.
- Draw prevention.
- Statistics.
- Animations.
- Offline persistence.

### V2 — Online Multiplayer

Potential stack:

- Supabase Auth.
- PostgreSQL.
- Supabase Realtime.
- Server-authoritative move validation.
- Private rooms.
- Matchmaking.
- Reconnection.
- Match history synchronization.

### V3 — Competitive Features

- Player profiles.
- Leaderboards.
- Rankings.
- Matchmaking improvements.
- AI opponent.
- Additional board variants.

These future features must not delay V1.

---

## 16. Product Success Metrics

Evaluate the game through:

- Average match duration.
- Percentage of matches ending in a draw.
- Win distribution between X and O.
- Average number of movement actions.
- Frequency of repeated-state draws.
- Invalid move attempts.
- User feedback on rule clarity.

Initial internal testing target:

- Typical match duration: 2–4 minutes.
- Low frequency of repetitive matches.
- No infinite movement cycles.
- No invalid game states.

These are targets to validate through playtesting, not guaranteed outcomes.

---

## 17. Final Product Definition

Three in a Row is an offline-first, two-player tactical board game.

Its defining feature is the combination of three-piece movement and temporary tile cooldowns.

The first release prioritizes correctness, simplicity, performance and enjoyable gameplay.

Online multiplayer is a future extension, not a dependency of the initial release.

**End of PRD.**