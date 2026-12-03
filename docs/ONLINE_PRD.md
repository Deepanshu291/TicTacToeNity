# Product Requirements Document
# Three in a Row — Online Multiplayer (V2)

**Document Version:** 1.0  
**Product Version:** V2  
**Status:** Proposed for Development  
**Platform:** Android first, iOS later  
**Frontend:** Expo + React Native + TypeScript  
**Backend:** Supabase  
**Database:** PostgreSQL  
**Realtime:** Supabase Realtime  
**Architecture:** Server-authoritative multiplayer

---

# 1. Product Overview

Three in a Row Online extends the existing offline tactical Tic-Tac-Toe game to support two players competing over the internet.

The game retains its original mechanics:

- 3×3 board.
- Two players: X and O.
- Three pieces per player.
- Initial placement phase.
- Movement phase.
- Temporary tile cooldown.
- Immediate reversal prevention.
- Three-in-a-row winning condition.
- Movement limit and repetition-based draw detection.

Online players can:

1. Create a private match.
2. Join a match using an invitation code.
3. Find an opponent through random matchmaking.
4. Play in real time.
5. Reconnect after temporary network interruption.
6. View completed match results.
7. Request a rematch.

The online implementation must preserve the existing offline gameplay.

## 1.1 Product Vision

Create a reliable, low-latency multiplayer board game where two players can compete regardless of their physical location.

## 1.2 Core Principles

- Server-authoritative gameplay.
- Fair and deterministic game rules.
- Real-time state synchronization.
- Secure room access.
- Reliable reconnection.
- Minimal backend complexity.
- Preserve existing local gameplay.
- Design for future competitive features.

---

# 2. Objectives

## Primary Objectives

1. Enable two remote players to play together.
2. Implement private room creation and joining.
3. Implement random matchmaking.
4. Synchronize game state between both clients.
5. Validate every action on the server.
6. Prevent duplicate and out-of-turn actions.
7. Support temporary disconnections.
8. Persist completed match results.
9. Protect private rooms and player data.
10. Maintain compatibility with the existing game engine.

## Non-Goals

The following features are excluded from the initial online release:

- Voice chat.
- Video chat.
- In-game messaging.
- Friends list.
- Tournaments.
- Ranked seasons.
- Paid subscriptions.
- In-app purchases.
- Spectator mode.
- Multiple game modes.
- AI matchmaking.

These can be considered in later versions.

---

# 3. Technology Stack

| Component | Technology |
|---|---|
| Mobile application | Existing Expo + React Native |
| Language | TypeScript |
| State management | Zustand |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Initial identity | Anonymous authentication |
| Realtime communication | Supabase Realtime |
| Server-side operations | PostgreSQL RPC and Edge Functions |
| Database security | Row Level Security |
| Offline mode | Existing local game engine |
| Online game state | Server-authoritative state |
| Testing | Jest, integration tests |
| Deployment | Supabase hosted project |

Use PostgreSQL transactions or secure server-side functions for authoritative game actions.

Supabase Realtime is responsible for distributing state updates, not deciding whether a move is valid.

---

# 4. Player Identity and Authentication

## 4.1 Anonymous Authentication

For the first online release, players should not need to create an account manually.

Use Supabase anonymous authentication.

On first launch:

1. Initialize the Supabase client.
2. Check for an existing authenticated session.
3. If no valid session exists, create an anonymous user.
4. Store the session securely through the supported authentication storage mechanism.
5. Load or create the associated player profile.

Players should be assigned a persistent internal user ID.

## 4.2 Player Profile

Initial profile fields:

- User ID.
- Display name.
- Avatar identifier.
- Account creation timestamp.
- Account type.

Players can initially receive automatically generated display names.

Example:

- Player_4821
- Shadow_X
- Golden_O

Allow users to edit their display name.

Do not expose sensitive authentication information.

## 4.3 Future Account Upgrade

Anonymous users may later upgrade to permanent accounts through supported authentication providers.

Account linking must preserve their existing match history and player identity.

This is not required for V2.0.

---

# 5. Online Game Modes

The online system supports two primary match types.

## 5.1 Private Match

One player creates a private room.

Workflow:

1. Player opens Online Multiplayer.
2. Selects Create Private Match.
3. Backend creates a waiting match.
4. Backend generates a unique invitation code.
5. Player receives the invitation code.
6. Player shares it with another person.
7. Second player enters the code.
8. Backend validates the invitation.
9. Second player joins the room.
10. The match starts after both players are assigned.

Private room requirements:

- Unique room code.
- Room expiration.
- Maximum two players.
- Prevent duplicate joining.
- Prevent unauthorized room access.
- Display waiting status.
- Allow room creator to cancel before the opponent joins.

Recommended invitation code:

- Six alphanumeric characters.
- Case-insensitive.
- Easy to share.
- Exclude ambiguous characters such as O, 0, I and 1.

Room codes are invitations, not substitutes for authentication.

## 5.2 Random Matchmaking

Players can request a random opponent.

Workflow:

1. Player selects Find Match.
2. Backend verifies that the player is eligible.
3. Player enters matchmaking queue.
4. Backend finds another compatible waiting player.
5. Backend creates or assigns a match.
6. Both players receive match confirmation.
7. The server assigns X and O.
8. Both clients receive the initial game state.
9. Match begins.

Requirements:

- Prevent duplicate queue entries.
- A player cannot join multiple active matches.
- Remove cancelled queue entries.
- Prevent a player from being matched with themselves.
- Handle simultaneous matchmaking requests safely.
- Handle stale queue entries.
- Allow matchmaking cancellation.

Initially, matchmaking can use a simple FIFO queue.

No rating-based matchmaking is required for V2.

---

# 6. Player Roles

Each match has exactly two players:

- Player X.
- Player O.

The server assigns roles when the match starts.

Role assignment should be deterministic for that match.

Players must not be able to choose or change their symbol after the match begins.

The server determines:

- Current player.
- Match status.
- Game phase.
- Valid actions.
- Winner.
- Draw status.

---

# 7. Online Gameplay

The existing local gameplay rules remain authoritative.

## 7.1 Placement Phase

- X and O alternate placements.
- Each player places three pieces.
- The server validates every placement.
- The server updates the authoritative game state.
- The opponent receives the updated state.
- The server checks for a win after every placement.

## 7.2 Movement Phase

After all six pieces are placed:

1. Current player selects an owned piece.
2. Current player selects a legal empty destination.
3. Client submits the requested movement.
4. Server validates the movement.
5. Server applies the movement.
6. Server creates cooldown on the vacated tile.
7. Server checks winning and draw conditions.
8. Server changes the active player.
9. Both clients receive the updated state.

## 7.3 Cooldown Synchronization

The cooldown mechanic must be calculated by the server.

When X moves from tile 9 to tile 3:

- Tile 9 becomes unavailable to both players.
- Tile 9 is associated with X as cooldown owner.
- O cannot select tile 9 during its upcoming turn.
- Tile 9 becomes available when X's next turn begins.

The server maintains all cooldown counters.

Clients must never independently determine when a cooldown expires.

## 7.4 Winning and Draw Detection

The server applies the existing PRD rules:

Winning:
- Three horizontal.
- Three vertical.
- Three diagonal.

Draw:
- 20 successful movement actions.
- Third occurrence of the same eligible complete game state.
- No legal moves for the active player.

Winning always takes priority over draw detection.

The server stores the final result.

Clients render the result but cannot declare a match complete independently.

---

# 8. Server-Authoritative Architecture

This is the most important architectural requirement.

The server owns the actual game state.

The client submits actions, not complete replacement game states.

Example client action:

```typescript
interface MovePieceAction {
  matchId: string;
  actionId: string;
  type: "MOVE_PIECE";
  pieceId: string;
  destination: number;
  expectedVersion: number;
}
```

The client must not submit:

- Its own winner determination.
- Its own cooldown expiration.
- A replacement board.
- An arbitrary current player.
- Arbitrary movement counters.
- Arbitrary game status.

The server must:

1. Authenticate the player.
2. Verify match membership.
3. Verify the match is active.
4. Verify the correct player's turn.
5. Validate the action.
6. Check expected game version.
7. Apply the action transactionally.
8. Update cooldowns.
9. Check winning conditions.
10. Check draw conditions.
11. Switch the active player.
12. Increment the state version.
13. Persist the action.
14. Publish the resulting state.

All operations must be atomic.

Use idempotency to prevent duplicate actions.

If the same action is submitted again with the same action ID, it must not execute twice.

---

# 9. Realtime Synchronization

Supabase Realtime will distribute authoritative state updates.

## 9.1 Event Types

Suggested events:

- MATCH_CREATED
- PLAYER_JOINED
- MATCH_STARTED
- GAME_STATE_UPDATED
- TURN_CHANGED
- PLAYER_DISCONNECTED
- PLAYER_RECONNECTED
- MATCH_COMPLETED
- MATCH_CANCELLED
- OPPONENT_LEFT
- REMATCH_REQUESTED

Events must contain sufficient identifiers and version information.

Avoid sending unnecessary sensitive player data.

## 9.2 State Versioning

Every successful state mutation increments the match version.

Example:

```typescript
interface MatchUpdate {
  matchId: string;
  version: number;
  state: GameState;
  updatedAt: string;
}
```

Clients should ignore stale updates.

If a version gap is detected, the client should retrieve the latest authoritative snapshot.

Realtime messages are notifications, not proof that a database transaction succeeded.

## 9.3 Reconnection

When a player reconnects:

1. Reauthenticate the player.
2. Verify match membership.
3. Fetch the latest authoritative match state.
4. Subscribe to the match's realtime updates.
5. Verify the current version.
6. Restore the board.
7. Restore cooldown indicators.
8. Restore turn status.
9. Allow actions only after synchronization.

Do not rely exclusively on events received before reconnection.

---

# 10. Disconnect and Abandonment Handling

Temporary network interruption should not immediately end a match.

Recommended V2 policy:

- Detect disconnection using Supabase Presence and connection monitoring.
- Display opponent connection status.
- Allow a 60-second reconnection grace period.
- Restore the match if the player reconnects within the grace period.
- If the player does not reconnect, mark the match as abandoned.
- Award the connected player a forfeit win according to the match policy.

The server must own the abandonment deadline.

Never use a client's local clock to determine forfeits.

Use a server-side scheduled process or reliable backend job to process expired grace periods.

If the match is already complete, reconnection must not reopen it.

Provide a clear message explaining when a match has been forfeited.

---

# 11. Rematch

After a match completes:

- Both players can request a rematch.
- A rematch request is stored server-side.
- A new match starts only when both players accept.
- The new match receives a new match ID.
- Roles X and O may be swapped.
- Previous match history remains unchanged.

If one player declines or leaves, no new match is created.

---

# 12. Database Design

Use PostgreSQL.

Recommended tables:

## profiles

| Field | Type |
|---|---|
| id | UUID |
| display_name | TEXT |
| avatar_id | TEXT |
| created_at | TIMESTAMPTZ |
| updated_at | TIMESTAMPTZ |

The profile ID must reference the authenticated user.

## matches

| Field | Type |
|---|---|
| id | UUID |
| room_code | TEXT, nullable |
| match_type | TEXT |
| status | TEXT |
| game_state | JSONB |
| current_player | TEXT |
| winner_id | UUID, nullable |
| state_version | BIGINT |
| movement_turns | INTEGER |
| created_at | TIMESTAMPTZ |
| started_at | TIMESTAMPTZ, nullable |
| completed_at | TIMESTAMPTZ, nullable |
| expires_at | TIMESTAMPTZ, nullable |

## match_players

| Field | Type |
|---|---|
| id | UUID |
| match_id | UUID |
| user_id | UUID |
| symbol | TEXT |
| joined_at | TIMESTAMPTZ |
| connection_status | TEXT |

Add unique constraints to prevent duplicate membership and duplicate player symbols within one match.

## match_actions

| Field | Type |
|---|---|
| id | UUID |
| match_id | UUID |
| action_id | UUID |
| player_id | UUID |
| action_type | TEXT |
| payload | JSONB |
| resulting_version | BIGINT |
| created_at | TIMESTAMPTZ |

Use a unique constraint on match_id and action_id.

## matchmaking_queue

| Field | Type |
|---|---|
| id | UUID |
| user_id | UUID |
| status | TEXT |
| created_at | TIMESTAMPTZ |
| expires_at | TIMESTAMPTZ |

A player must not have multiple active queue entries.

## rematch_requests

| Field | Type |
|---|---|
| id | UUID |
| previous_match_id | UUID |
| requester_id | UUID |
| accepted_by | UUID, nullable |
| status | TEXT |
| created_at | TIMESTAMPTZ |

Use appropriate indexes and foreign keys.

Database constraints and transaction logic must enforce critical invariants.

---

# 13. Database Security

Security is mandatory.

Use Row Level Security on exposed tables.

Requirements:

- Players can read only matches they belong to.
- Players can read their own profile.
- Players cannot directly modify authoritative game state.
- Players cannot directly assign themselves X or O.
- Players cannot directly set winners.
- Players cannot manipulate cooldowns.
- Players cannot directly modify movement counters.
- Players cannot join private rooms without validation.
- Players cannot inspect another user's private information.

All authoritative game mutations must pass through protected server-side functions.

Use Supabase service credentials only on trusted server infrastructure.

Never place service-role keys in the mobile application.

Use private Realtime channels with membership authorization where appropriate.

Review RLS and RPC execution permissions before production deployment.

---

# 14. Application Screens

## Online Multiplayer Home

Options:

- Play Online.
- Create Private Room.
- Join Private Room.
- Find Random Match.
- Back to Local Game.

## Private Room Screen

Display:

- Invitation code.
- Share invitation action.
- Waiting status.
- Opponent joined status.
- Cancel room action.

## Matchmaking Screen

Display:

- Finding opponent.
- Waiting animation.
- Cancel search.
- Match found confirmation.

## Online Game Screen

Reuse the existing local game screen.

Add:

- Opponent display name.
- Connection status.
- Online indicator.
- Server-synchronized turn information.
- Reconnection status.

The board UI should remain shared between local and online game modes.

## Online Result Screen

Display:

- Win, loss or draw.
- Opponent display name.
- Match duration.
- Total moves.
- Rematch.
- Return to online menu.

## Reconnection Screen

Display:

- Reconnecting.
- Connection restored.
- Synchronizing match.
- Opponent disconnected.
- Match abandoned, when applicable.

---

# 15. Online Match State Lifecycle

Suggested lifecycle:

WAITING
  |
  v
READY
  |
  v
ACTIVE
  |
  +----> COMPLETED
  |
  +----> DISCONNECT_GRACE
                |
                +----> ACTIVE
                |
                +----> ABANDONED

Additional terminal states:

- CANCELLED
- EXPIRED

State transitions must be validated by the backend.

Do not allow clients to arbitrarily change match status.

---

# 16. Failure Handling

Handle the following cases:

- Network failure.
- Supabase connection interruption.
- Realtime subscription failure.
- Duplicate action.
- Out-of-order event.
- Stale game version.
- Invalid move.
- Expired private room.
- Invalid invitation code.
- Already occupied room.
- Duplicate matchmaking request.
- Player already in active match.
- Player disconnects.
- Player reconnects after match completion.
- Backend transaction failure.

Provide useful error messages.

Never display a successful move if the server rejected it.

---

# 17. Performance and Reliability

Targets for initial testing:

- Typical move synchronization: under 500 ms under a good network connection.
- Room joining: under 3 seconds under normal network conditions.
- Match restoration: under 3 seconds under normal network conditions.
- No duplicate successful actions.
- No conflicting game states.
- No client-side winner manipulation.

These are performance targets, not guarantees.

Use state versioning and idempotency for consistency.

---

# 18. Analytics and Match History

Store completed match records.

Track:

- Match ID.
- Match type.
- Player identities.
- Assigned symbols.
- Winner.
- Draw reason.
- Match duration.
- Movement count.
- Match completion time.

Later analytics may include:

- Win percentage.
- Average match duration.
- Draw percentage.
- Match abandonment rate.
- Matchmaking wait time.

Avoid collecting unnecessary personal information.

---

# 19. Testing Requirements

## Game Logic

Reuse the existing deterministic game engine tests.

The backend must enforce equivalent authoritative rules.

## Backend Tests

Test:

- Anonymous authentication.
- Profile creation.
- Private room creation.
- Room joining.
- Invalid invitation codes.
- Duplicate room joining.
- Match initialization.
- X/O assignment.
- Valid placements.
- Valid movements.
- Invalid movements.
- Cooldown validation.
- Cooldown expiration.
- Winning.
- Draw detection.
- Movement limits.
- Repetition detection.
- Duplicate action IDs.
- Stale state versions.
- Unauthorized requests.

## Multiplayer Integration Tests

Test:

- Two clients joining the same room.
- X making a move.
- O receiving the move.
- O making a move.
- X receiving the move.
- Both clients displaying identical state.
- Disconnect and reconnect.
- Stale event recovery.
- Match completion.
- Rematch.

## Security Tests

Verify:

- Non-members cannot read private matches.
- Non-members cannot subscribe to private match channels.
- Players cannot modify game state directly.
- Players cannot impersonate another player.
- Players cannot assign themselves a symbol.
- Players cannot change the winner.
- Service credentials are never exposed.

---

# 20. Release Plan

## V2.0 — Private Multiplayer

- Anonymous authentication.
- Player profiles.
- Private room creation.
- Invitation codes.
- Join room.
- Realtime gameplay.
- Server-side move validation.
- Reconnection.
- Match history.

## V2.1 — Random Matchmaking

- Matchmaking queue.
- Random opponent matching.
- Queue cancellation.
- Player presence.
- Rematch.

## V2.2 — Competitive Features

- Persistent profiles.
- Leaderboards.
- Win/loss statistics.
- Match history screen.
- Account linking.
- Ranking system.

---

# 21. Acceptance Criteria

V2 is ready for release when:

1. Two authenticated players can play online.
2. Private rooms work reliably.
3. Random matchmaking works without duplicate assignments.
4. All moves are validated by the server.
5. Both clients display identical authoritative state.
6. Cooldown mechanics work correctly.
7. Invalid moves are rejected.
8. Duplicate actions cannot execute twice.
9. Disconnected players can reconnect.
10. Completed matches persist correctly.
11. RLS prevents unauthorized access.
12. No service-role credentials are present in the application.
13. Existing offline gameplay continues to work.
14. Android production builds succeed.
15. Critical security and integration tests pass.

---

# 22. Final Product Definition

Three in a Row Online is a server-authoritative two-player multiplayer extension of the original offline tactical board game.

Supabase manages identity, database persistence, realtime updates and protected server-side operations.

The existing Expo application continues to provide the user interface and the local game mode.

The server is the ultimate authority for all online game actions and match results.

**End of Online PRD.**