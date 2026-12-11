# Three in a Row (`TICTACTOENITY`)

An offline, local two-player tactical Tic-Tac-Toe mobile game built with **Expo**, **React Native**, and **TypeScript**.

Instead of endlessly placing new marks, each player controls **three pieces**. After placing all pieces on the 3×3 board, players reposition their pieces turn by turn while navigating **temporary tile cooldowns** and **immediate reversal restrictions**.

---

## Gameplay Rules

1. **Placement Phase**
   - Two players (`X` and `O`) take turns placing **3 pieces each** on empty tiles of the 3×3 board.
   - Forming three in a row horizontally, vertically, or diagonally wins immediately, even during placement.
   - Once all 6 pieces are placed without a winner, play enters the movement phase.

2. **Movement Phase**
   - On your turn, select one of your 3 pieces and move it to **any legal empty tile** (adjacent movement is not required).
   - You must move exactly one piece per turn; passing is not allowed.

3. **Tile Cooldowns**
   - When a piece leaves a tile, that vacated tile enters cooldown and becomes temporarily unavailable to **both** players.
   - The cooldown belongs to the player who created it and expires at the **beginning of that player's next turn** (before piece selection).

4. **Immediate Reversal Prevention**
   - You cannot immediately move the same piece straight back to the tile it left on your previous movement turn.
   - Moving a different piece replaces this restriction.

5. **Win & Draw Conditions**
   - **Win:** Three of your pieces in a straight line (horizontal, vertical, or diagonal). Winning always takes priority over a draw.
   - **Draw:**
     - **20** successful movement actions completed without a winner.
     - **3rd** occurrence of an identical eligible game state.
     - Active player has no legal moves.

---

## Features & Screens

- **Home (`/`)**: Launch local matches or navigate to Statistics, Settings, and Rules.
- **Local Game (`/game`)**: Pass-and-play 3×3 tactical board with legal destination highlights, cooldown indicators, move counter (`0 / 20`), sound effects, haptic feedback, and instant restart.
- **Statistics (`/statistics`)**: Tracks games played, X/O wins, draws, average match duration, total movements, and the 20 most recent completed matches persisted locally.
- **Settings (`/settings`)**: Independent toggles for sound effects and haptic feedback, plus local statistics reset.
- **How to Play (`/how-to-play`)**: Concise in-app breakdown of placement, movement, cooldowns, reversal rules, and draw conditions.

---

## Tech Stack

- **Framework:** Expo (`~58.0.26`), React Native (`0.88.0`, New Architecture enabled), React (`19.3.0`)
- **Language:** TypeScript (`~5.9.3`, strict mode)
- **Navigation:** Expo Router (`~58.0.33`)
- **State Management:** Zustand (`^5.0.11`)
- **Animations & Feedback:** React Native Reanimated (`4.7.1`), Expo Audio, Expo Haptics
- **Local Storage:** `@react-native-async-storage/async-storage` (`~2.2.0`)
- **Testing:** Jest (`^30.2.0`), `jest-expo`, React Native Testing Library (`^14.0.0`)

---

## Project Structure

```text
.
├── app/                         # Expo Router screens (_layout, index, game, statistics, settings, how-to-play)
├── src/
│   ├── game/                    # Pure TypeScript deterministic game engine
│   │   ├── constants.ts         # Board size, piece/movement/repetition limits, winning lines
│   │   ├── types.ts             # Game state, piece, cooldown, and action result types
│   │   ├── state.ts             # Game initialization & reset
│   │   ├── movement.ts          # Legal move calculation & validation
│   │   ├── transitions.ts       # Piece placement & movement transitions
│   │   ├── winning.ts           # Win detection, draw detection, and repetition signatures
│   │   ├── simulation.ts        # Automated gameplay simulation checks
│   │   └── index.ts             # Public game engine API
│   ├── features/game/           # Board, game screen, feedback effects, and settings UI
│   ├── store/                   # Zustand stores (gameStore, appStore)
│   ├── storage/                 # AsyncStorage schema validation and persistence (appStorage)
│   └── theme/                   # Color palette and spacing tokens
├── __tests__/                   # Theme tests
├── scripts/                     # Simulation runner (run-simulation.cjs)
├── docs/                        # Product requirements (PRD.md) and specifications
├── app.json                     # Expo app configuration (package: com.devxoxosteam.infintettt)
└── eas.json                     # EAS Build profiles (development, preview, production)
```

---

## Getting Started

### Prerequisites

- Node.js (LTS recommended) and npm
- For local Android builds: Android SDK (`ANDROID_HOME`) and a JDK (e.g., JDK 17/21 or Android Studio JBR)

### Install Dependencies

```bash
npm install
```

### Run the App

```bash
# Start Expo dev server
npm start

# Build & run on Android
npm run android

# Build & run on iOS
npm run ios
```

---

## Scripts

| Command | Description |
|---|---|
| `npm run typecheck` | Run TypeScript strict type checking (`tsc --noEmit`) |
| `npm test` | Run Jest unit and component test suites (`jest --watchAll=false`) |
| `npm run simulate` | Compile and run the game engine simulation script |

---

## Building an Android APK

### Option 1: Local Gradle Build

1. Generate the native Android project (if not already present):

   ```bash
   npx expo prebuild --platform android
   ```

2. Build the release APK:

   ```bash
   ANDROID_HOME=~/Android/Sdk JAVA_HOME=/path/to/jdk ./android/gradlew -p android assembleRelease
   ```

   The generated APK will be output to:

   ```text
   android/app/build/outputs/apk/release/app-release.apk
   ```

   > **Note:** By default in the Expo-generated `android/app/build.gradle`, `release` uses the debug keystore (`debug.keystore`). Configure a release signing keystore before distributing publicly.

### Option 2: EAS Build

Build profiles are configured in `eas.json` (`development`, `preview`, and `production`):

```bash
npx eas-cli build --platform android --profile preview
```

---

## Architecture Notes

- **Engine Independence:** `src/game/` contains pure TypeScript with no dependencies on React Native, Zustand, or AsyncStorage. All transitions return immutable states with deterministic outputs and permanent piece IDs.
- **Persistence Boundary:** `src/storage/appStorage.ts` validates stored JSON payloads (`isAppSettings`, `isCompletedMatch`) before hydrating the app store.
- **Full Specification:** See [`docs/PRD.md`](docs/PRD.md) for the complete V1 product requirements.
