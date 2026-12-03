# Online Multiplayer — Codex Prompt Library
# Three in a Row V2

## Global Instructions

Before executing any stage:

1. Read AGENTS.md.
2. Read docs/PRD.md.
3. Read docs/ONLINE_PRD.md.
4. Inspect the existing implementation.
5. Preserve all working offline functionality.
6. Reuse the existing game engine.
7. Do not duplicate gameplay rules.
8. Do not expose Supabase service-role credentials.
9. Do not trust client-submitted game state.
10. Write and execute tests.

Use the following architecture:

- Expo + React Native.
- TypeScript.
- Zustand.
- Supabase Auth.
- PostgreSQL.
- Supabase Realtime.
- PostgreSQL RPC for transactional game operations.
- Supabase Edge Functions where appropriate.
- Row Level Security.

Use the existing project dependency versions where possible.

Never replace the existing application architecture without a documented technical reason.

---

# STAGE 0 — Existing Project and Architecture Audit

Act as a senior software architect.

Inspect the existing Three in a Row repository.

Read:

- AGENTS.md.
- docs/PRD.md.
- docs/ONLINE_PRD.md.
- Existing game engine.
- Zustand stores.
- Existing UI components.
- Existing storage implementation.
- Existing tests.

Tasks:

1. Understand the existing local game architecture.
2. Verify that the game engine is independent of React Native.
3. Verify that game state is serializable.
4. Verify permanent piece IDs.
5. Review cooldown logic.
6. Review winning and draw detection.
7. Identify how local game sessions are managed.
8. Identify the changes needed for multiplayer.
9. Propose the backend architecture.
10. Identify security risks.

Prepare a migration plan.

The proposed architecture must preserve local multiplayer on one device.

Do not modify files yet.

Report:
- Existing architecture.
- Required changes.
- Database architecture.
- Security model.
- Realtime strategy.
- Migration risks.
- Implementation roadmap.

Wait for approval.

---

# STAGE 1 — Supabase Integration

Integrate Supabase into the existing Expo application.

Requirements:

- Use the official Supabase JavaScript client.
- Configure environment variables.
- Use Expo-compatible authentication storage.
- Enable persistent authentication sessions.
- Configure secure session refresh.
- Create a centralized Supabase client.
- Create typed database interfaces.
- Create authentication services.

Environment configuration:

Use public client configuration variables for the Supabase project URL and publishable key.

Never include the service-role key in the mobile application.

Create an environment example file without actual secrets.

Implement:

1. Supabase initialization.
2. Session restoration.
3. Anonymous authentication.
4. Sign-out functionality.
5. Authentication state listener.
6. Error handling.

Do not implement matchmaking or gameplay yet.

Test:

- New anonymous user.
- Existing session restoration.
- Session refresh.
- Sign-out.
- Missing environment variables.
- Network errors.

Document required Supabase dashboard configuration.

---

# STAGE 2 — Database Schema and Security

Create version-controlled Supabase database migrations.

Implement tables:

1. profiles
2. matches
3. match_players
4. match_actions
5. matchmaking_queue
6. rematch_requests

Requirements:

- UUID primary keys.
- Foreign key constraints.
- Unique constraints.
- Appropriate indexes.
- Timestamps.
- Valid status values.
- Match membership constraints.
- Duplicate action protection.
- Match version tracking.

Create database migrations under:

supabase/migrations/

Security requirements:

1. Enable RLS on exposed tables.
2. Players can access only authorized match records.
3. Players cannot directly modify authoritative game state.
4. Players cannot directly set winners.
5. Players cannot modify movement counters.
6. Players cannot assign themselves player symbols.
7. Non-members cannot read private matches.
8. Protect room codes from unauthorized access.

Implement the necessary database policies.

Use narrowly scoped security-definer functions only when needed.

For security-definer functions:

- Set a safe search_path.
- Validate auth.uid().
- Verify match membership.
- Validate every supplied parameter.
- Restrict execution permissions.
- Never trust client-supplied player IDs.

Create database tests or security verification scripts.

Do not expose service credentials.

Deliver:
- SQL migrations.
- RLS policies.
- Database types.
- Security documentation.

---

# STAGE 3 — Player Profiles and Private Rooms

Implement online player profiles and private match creation.

Profile functionality:

- Automatically create a profile after anonymous authentication.
- Generate a default display name.
- Allow display name editing.
- Validate display name length.
- Prevent invalid characters where appropriate.
- Load existing profile data.

Private match functionality:

1. Authenticated player requests a private match.
2. Backend generates a unique invitation code.
3. Backend creates a waiting match.
4. Creator is assigned a reserved player position.
5. Return match ID and invitation code.
6. Second player submits invitation code.
7. Backend validates the code.
8. Backend checks room status and expiry.
9. Backend prevents duplicate membership.
10. Backend assigns the second player.
11. Backend initializes the game.
12. Backend marks the match active.

Requirements:

- Six-character invitation code.
- Case-insensitive validation.
- Collision-safe generation.
- Exclude ambiguous characters.
- Room expiry.
- Maximum two players.
- Atomic room joining.
- Prevent creator from joining twice.
- Prevent one user from occupying multiple slots.

Create protected backend operations.

Do not allow clients to directly update room membership.

Create unit and integration tests.

---

# STAGE 4 — Server-Authoritative Game Engine

This is the most important stage.

Implement the server-authoritative game system.

Reuse the existing TypeScript game engine's rules as the source of truth.

Do not implement a separate set of game rules with subtly different behavior.

If the existing engine cannot execute in the chosen server runtime, port its pure logic while preserving behavior and add parity tests.

Create a protected server-side action endpoint using PostgreSQL RPC.

Suggested operation:

submit_game_action(
  match_id,
  action_id,
  expected_version,
  action_payload
)

Requirements:

1. Authenticate the caller.
2. Identify the caller using auth.uid().
3. Verify match membership.
4. Verify active match status.
5. Verify the correct player's turn.
6. Validate the expected state version.
7. Check action ID idempotency.
8. Validate the requested placement or movement.
9. Validate cooldowns.
10. Validate piece ownership.
11. Validate destination.
12. Apply the action atomically.
13. Update cooldown state.
14. Check winning conditions.
15. Check draw conditions.
16. Update the active player.
17. Increment state version.
18. Persist action history.
19. Return authoritative state.

Critical requirements:

- Use database transactions.
- Prevent concurrent moves from both players from corrupting state.
- Use appropriate row locking or optimistic concurrency controls.
- Make duplicate requests idempotent.
- Reject stale state versions.
- Never accept a replacement game state from a client.
- Never trust client-submitted winner information.

Use PostgreSQL RPC for atomic game mutations.

Use Edge Functions only for operations that genuinely require application-server orchestration.

Create tests for all valid and invalid game actions.

Test concurrent submissions.

---

# STAGE 5 — Supabase Realtime Synchronization

Implement real-time match synchronization.

Requirements:

- Use private Realtime channels.
- Authorize channel membership.
- Publish authoritative game updates.
- Subscribe to the current match.
- Track opponent presence.
- Track connection state.
- Handle subscription failures.
- Handle stale events.
- Handle duplicate events.
- Handle out-of-order events.

Suggested event structure:

{
  "event": "GAME_STATE_UPDATED",
  "matchId": "uuid",
  "version": 12,
  "state": {},
  "timestamp": "server timestamp"
}

Never treat a broadcast as an authoritative database write.

The database transaction must complete before the client treats an action as successful.

Implement version-based synchronization.

Client requirements:

1. Ignore stale versions.
2. Detect missing versions.
3. Fetch the latest server snapshot when necessary.
4. Recover from subscription interruptions.
5. Restore current turn.
6. Restore cooldown states.
7. Restore game phase.
8. Restore completed match results.

Test using two separate authenticated client sessions.

Verify both clients always converge on the same authoritative state.

---

# STAGE 6 — Online Game Session Architecture

Integrate online gameplay without breaking local gameplay.

Create a game session abstraction.

Suggested interface:

interface GameSession {
  getState(): GameState;

  subscribe(
    listener: (state: GameState) => void
  ): () => void;

  performAction(
    action: GameAction
  ): Promise<void>;

  reconnect(): Promise<void>;

  dispose(): void;
}

Implement:

LocalGameSession:
- Uses existing local game engine.
- Does not require authentication.
- Does not require network access.

OnlineGameSession:
- Uses Supabase.
- Sends actions to the server.
- Receives authoritative updates.
- Handles reconnection.
- Handles rejected actions.

Create a session manager that selects the appropriate session implementation.

Update Zustand to consume game session state.

Reuse the existing board and game UI.

Do not create separate board implementations for local and online games.

Do not optimistically modify authoritative online game state unless an explicit rollback mechanism has been implemented and tested.

Display a pending action indicator while awaiting server confirmation.

---

# STAGE 7 — Online Matchmaking

Implement random matchmaking.

Workflow:

1. Authenticate the player.
2. Check for an existing active match.
3. Create a matchmaking queue request.
4. Find another eligible player.
5. Atomically assign both players.
6. Create the match.
7. Assign X and O.
8. Initialize the game state.
9. Remove queue entries.
10. Notify both players.

Requirements:

- FIFO matching initially.
- No duplicate queue entries.
- No self-matching.
- Prevent multiple active matches.
- Atomic matching.
- Queue cancellation.
- Stale queue cleanup.
- Matchmaking timeout handling.
- Recovery after network interruption.

Use a protected database function or server-side matchmaking service.

Do not perform matchmaking by reading a public queue from the client.

Do not allow clients to assign opponents.

Test concurrent matchmaking requests.

Verify that two users cannot be assigned to multiple matches simultaneously.

---

# STAGE 8 — Disconnect, Reconnection and Rematch

Implement connection lifecycle handling.

Use Supabase Presence for online connection indicators.

Do not treat presence alone as proof that a player has permanently abandoned a match.

Implement:

- Connection status.
- Opponent disconnected message.
- 60-second reconnection grace period.
- Reconnection.
- Authoritative snapshot recovery.
- Expired grace period processing.
- Match abandonment.
- Forfeit result.
- Rematch requests.

Server requirements:

- Store disconnect deadlines using server time.
- Process expired deadlines using a reliable scheduled backend mechanism.
- Verify match is still active before declaring a forfeit.
- Never let a client declare its opponent disconnected permanently.
- Prevent completed matches from reopening.

Rematch requirements:

1. One player requests rematch.
2. Other player receives request.
3. Other player accepts or declines.
4. New match is created only after acceptance.
5. Previous match remains unchanged.
6. Optionally swap X and O.

Test all disconnect and rematch scenarios.

---

# STAGE 9 — Online UI and User Experience

Integrate all online features into the existing UI.

Create:

1. Online multiplayer menu.
2. Create private room screen.
3. Join private room screen.
4. Private waiting room.
5. Matchmaking screen.
6. Online match screen.
7. Reconnection interface.
8. Online result screen.

Requirements:

- Show player names.
- Show X and O assignments.
- Show current player.
- Show online connection status.
- Show matchmaking progress.
- Show room invitation code.
- Support sharing room code.
- Display errors clearly.
- Display action confirmation.
- Display pending network actions.
- Handle cancellation.
- Support Android back navigation.

Reuse existing:

- GameBoard.
- GameTile.
- PlayerIndicator.
- CooldownIndicator.
- GameResultModal.

The same game board must support both local and online sessions.

Test all online navigation paths.

---

# STAGE 10 — Security, Integration and Load Testing

Perform a complete multiplayer security review.

Test:

1. Unauthenticated access.
2. Invalid room code.
3. Non-member match access.
4. Direct database mutation attempts.
5. Forged player IDs.
6. Forged player symbols.
7. Forged winners.
8. Invalid movement requests.
9. Duplicate action IDs.
10. Stale state versions.
11. Concurrent actions.
12. Realtime channel authorization.
13. Service-role key exposure.
14. Matchmaking abuse.
15. Reconnection after match completion.

Test with two or more independent clients.

Run realistic network interruption scenarios.

Verify the database and both clients agree on the final state.

Document all discovered issues.

Fix critical security and gameplay issues before release.

---

# STAGE 11 — Production Deployment

Prepare Supabase and Android production environments.

Tasks:

1. Create production Supabase project.
2. Apply database migrations.
3. Configure authentication.
4. Configure RLS.
5. Configure private Realtime channels.
6. Configure scheduled cleanup and abandonment processing.
7. Configure production environment variables.
8. Verify secrets are not bundled into the application.
9. Test private rooms.
10. Test matchmaking.
11. Test reconnection.
12. Test match completion.
13. Test offline local gameplay.
14. Generate Android production build.
15. Prepare deployment documentation.

Create:

- Database migration documentation.
- Supabase setup guide.
- Environment variable example.
- Deployment instructions.
- Security checklist.
- Production testing checklist.

Do not deploy development credentials to production.

---

## Final Definition of Done

Online multiplayer V2 is complete when:

- Two players can authenticate.
- Private room creation works.
- Invitation codes work.
- Players can join the same room.
- Random matchmaking works.
- Online gameplay works in real time.
- Server validates all game actions.
- Cooldown synchronization is correct.
- Both players see identical game state.
- Duplicate actions are rejected safely.
- Reconnection works.
- Match abandonment is handled.
- Rematches work.
- Match history persists.
- Security policies are verified.
- Existing offline gameplay remains functional.
- Android production build succeeds.

**End of Online Multiplayer Codex Prompt Library.**