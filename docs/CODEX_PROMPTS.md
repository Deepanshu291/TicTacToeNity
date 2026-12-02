# Three in a Row — Development Sequence

## Instructions for Every Prompt

Before executing any prompt:

- Read AGENTS.md.
- Read docs/PRD.md.
- Inspect the existing repository.
- Preserve existing working functionality.
- Do not implement future features unless explicitly requested.
- Do not skip tests.
- Report actual test results.

Execute the prompts sequentially.

---

# STAGE 0 — Repository Inspection and Planning

You are acting as a senior software architect.

Inspect the current repository for the Three in a Row mobile game.

Read:
- AGENTS.md
- docs/PRD.md
- Existing source files.
- Existing package configuration.

Tasks:

1. Understand the product requirements.
2. Inspect existing Expo configuration.
3. Identify missing dependencies.
4. Identify architectural problems.
5. Propose the final folder structure.
6. Identify potential conflicts in the game rules.
7. Prepare an implementation roadmap.

Do not modify files yet.

Return:
- Repository assessment.
- Proposed architecture.
- Dependency recommendations.
- Implementation sequence.
- Potential risks.

Wait for approval before making changes.

---

# STAGE 1 — Initialize Expo Application

Initialize the project using Expo, React Native and TypeScript.

Requirements:

- Android first.
- iOS compatibility later.
- Expo Router.
- Strict TypeScript.
- Zustand.
- Reanimated.
- AsyncStorage.
- Jest.
- React Native Testing Library.

Tasks:

1. Configure the Expo project.
2. Configure TypeScript.
3. Configure Expo Router.
4. Configure the root layout.
5. Create the recommended project structure.
6. Create a centralized theme system.
7. Configure testing.
8. Create a basic home screen.
9. Add a minimal navigation flow.

Do not implement game mechanics yet.

Use compatible dependency versions.

Do not install unnecessary libraries.

Validate:
- Expo diagnostics.
- TypeScript compilation.
- Application startup.
- Android development build when available.

Deliver a working project foundation.

---

# STAGE 2 — Implement Pure TypeScript Game Engine

Implement the complete game engine described in docs/PRD.md.

Create separate modules for:

- Types.
- Constants.
- Initial state.
- Placement.
- Movement.
- Cooldown.
- Winning detection.
- Draw detection.
- State transitions.

Requirements:

1. Nine board positions.
2. Two players, X and O.
3. Three permanent pieces per player.
4. Alternating placement.
5. Movement phase after six placements.
6. Any legal empty destination.
7. Cooldown on the vacated tile.
8. Cooldown expiration at the owner's next turn start.
9. Immediate reversal prevention.
10. Eight winning combinations.
11. Twenty movement-action limit.
12. Threefold repetition detection.
13. No-legal-move draw.

Use immutable state transitions.

Use permanent piece IDs.

Use deterministic functions.

Do not import React Native, Zustand or Expo inside the game engine.

Do not build UI in this stage.

Important:

Ensure the cooldown lifecycle is correct for both X and O.

Do not use setTimeout or wall-clock time for gameplay cooldowns.

Return explicit action errors for invalid moves rather than silently modifying state.

Create comprehensive unit tests.

Test all edge cases.

Do not proceed with UI until the engine tests pass.

---

# STAGE 3 — Game Engine Testing and Simulation

Perform an independent review of the game engine.

Tasks:

1. Test all eight winning combinations.
2. Test all placement scenarios.
3. Test X and O movement.
4. Test cooldown creation.
5. Test cooldown expiration.
6. Test immediate reversal.
7. Test occupied tile protection.
8. Test invalid player actions.
9. Test repetition detection.
10. Test movement limit.
11. Test no-legal-move draw.
12. Test winning priority over draw.

Create deterministic test scenarios.

Also implement a lightweight simulation runner for automated local matches.

The simulation runner should:

- Generate legal moves.
- Execute alternating player turns.
- Track match length.
- Track wins and draws.
- Detect invalid game states.

Run at least 200 deterministic or reproducibly seeded test matches using different legal move-selection strategies.

Produce a report containing:

- Total games.
- X wins.
- O wins.
- Draws.
- Average movement turns.
- Longest match.
- Draw reasons.
- Any discovered bugs.

Do not change gameplay rules based only on simulation results. Report proposed balance adjustments separately.

---

# STAGE 4 — Build Game Board UI

Build the main gameplay screen.

Requirements:

- Responsive 3×3 board.
- Player X uses blue.
- Player O uses gold.
- Dark premium theme.
- Clear tile boundaries.
- Selected piece indicator.
- Legal destination highlights.
- Cooldown tile indicator.
- Current player indicator.
- Placement progress.
- Movement phase instructions.

Placement interaction:

- Tap an available tile.
- Place the active player's piece.

Movement interaction:

1. Tap an owned piece.
2. Calculate legal destinations through the game engine.
3. Highlight available destinations.
4. Tap a legal destination.
5. Submit the action to Zustand.
6. Render the updated game state.

Additional requirements:

- Allow selected piece deselection.
- Prevent illegal interactions.
- Display useful feedback.
- Support Android back navigation.
- Support different screen sizes.
- Avoid hardcoded gameplay state.

Use the existing game engine.

Never duplicate game rules in UI components.

---

# STAGE 5 — Animations and Game Feedback

Polish the gameplay experience.

Use React Native Reanimated.

Implement:

1. Smooth piece movement.
2. Selection animation.
3. Legal destination highlighting.
4. Cooldown creation animation.
5. Cooldown expiration animation.
6. Winning line animation.
7. Result modal transition.
8. Turn transition feedback.

Sound:

- Piece placement.
- Piece movement.
- Invalid action.
- Winning.
- Draw.

Haptics:

- Successful placement.
- Successful movement.
- Invalid action.
- Match completion.

Add settings to enable and disable sound and haptics.

Requirements:

- Avoid excessive animations.
- Keep the board responsive.
- Avoid blocking game actions while animations play.
- Ensure animations do not modify game logic.
- Respect reduced-motion preferences where supported.

---

# STAGE 6 — Home, Result, Statistics and Settings

Implement all remaining V1 screens.

HOME:

- Game title and logo.
- Play Local Game.
- Statistics.
- Settings.
- How to Play.

RESULT:

- Winner or draw.
- Match duration.
- Movement count.
- Play Again.
- Home.

STATISTICS:

- Games played.
- X wins.
- O wins.
- Draws.
- Average match duration.
- Total movement actions.

SETTINGS:

- Sound toggle.
- Haptics toggle.
- Theme preference if implemented.
- Reset statistics.
- Rules reference.

Use AsyncStorage for persistence.

Requirements:

- Save only completed match results.
- Avoid duplicate statistics updates.
- Validate stored data.
- Handle corrupted storage safely.
- Keep persistence independent from the game engine.

Test application restart and data recovery.

---

# STAGE 7 — UX and Game Balance Review

Act as an independent game designer and QA engineer.

Review the entire application against docs/PRD.md.

Evaluate:

- Is placement easy to understand?
- Is movement easy to understand?
- Are cooldown rules obvious?
- Can players identify legal destinations?
- Are invalid actions explained?
- Are matches too short?
- Are matches too long?
- Are draw rates excessive?
- Are X and O balanced?
- Are there repetitive movement patterns?

Inspect the 200+ match simulation results.

Identify:

- Gameplay bugs.
- Balance concerns.
- UI problems.
- Accessibility issues.
- Performance problems.

Do not introduce additional mechanics without approval.

Provide a prioritized improvement report.

Implement only clearly justified bug fixes.

---

# STAGE 8 — Android Release Preparation

Prepare the application for an Android release.

Tasks:

1. Configure application name.
2. Configure Android package identifier.
3. Configure application icon.
4. Configure splash screen.
5. Configure app version.
6. Configure Android permissions.
7. Configure orientation.
8. Review application performance.
9. Check offline functionality.
10. Test on a physical Android device.
11. Generate a production Android build using EAS.

Requirements:

- No backend dependency.
- No unnecessary permissions.
- No development-only configuration in production.
- No critical console errors.
- No critical gameplay bugs.

Generate an APK for internal testing.

Prepare an AAB when ready for Google Play distribution.

Document the build commands and release steps.

---

# STAGE 9 — Final Code Review

Perform a complete project review.

Inspect:

- Architecture.
- Game engine.
- TypeScript.
- State management.
- UI components.
- Animations.
- Storage.
- Testing.
- Android configuration.
- Documentation.

Check for:

- Duplicate logic.
- Unused dependencies.
- Unnecessary complexity.
- Memory leaks.
- Invalid game states.
- Incorrect cooldown behavior.
- Incorrect draw detection.
- Accessibility problems.
- Performance regressions.

Run all available tests and diagnostics.

Update documentation.

Provide a final release-readiness report.

Do not claim the application is release-ready if critical issues remain.

---

## Definition of Done

The V1 release is complete when:

- Android application builds successfully.
- Two players can play on one device.
- Placement works correctly.
- Movement works correctly.
- Cooldowns work correctly.
- Winning detection works correctly.
- Draw detection works correctly.
- Animations work correctly.
- Statistics persist locally.
- The application works offline.
- Critical tests pass.
- No critical gameplay issues remain.

Future multiplayer functionality must not be implemented as part of V1.

