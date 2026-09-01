# Sudoku

An endless Sudoku game for Android and iOS, built with Kotlin Multiplatform and Compose Multiplatform.
Puzzles are generated at runtime — there are no bundled levels.

## How it works

Every game starts from a freshly generated puzzle:

1. A complete, valid grid is built by randomised backtracking.
2. Clues are removed one at a time, keeping only removals that leave the solution unique.
3. The result is rated by solving it the way a player would, and kept only if it demands the
   techniques the difficulty calls for.

Step 3 is what makes a level meaningful. Clue count alone is a poor difficulty signal — a 26-clue
puzzle can fall to plain singles while a 32-clue one needs an X-Wing — so `Difficulty` pairs a target
clue count with a band of required techniques.

| Level | Target givens | Hardest technique required |
|---|---|---|
| Easy | 42 | naked / hidden singles |
| Medium | 34 | locked candidates, naked pairs |
| **Hard** (shipping) | **28** | hidden pairs / triples, X-Wing |
| Expert | 24 | near-minimal clues |

## Rules

- Three mistakes end the game. A wrong entry stays on the board in red and can be overwritten.
- Three hints per game, each revealing one correct cell.
- Erase clears the selected cell; tapping the digit already in a cell clears it too.
- Undo steps back through your entries; it does not refund mistakes or hints.
- The clock stops when the game leaves the screen or the app is backgrounded.

Puzzle generation is measured at 9–106 ms (median ~48 ms) for Hard in a debug build on an iOS
simulator, and runs off the main thread behind a loading indicator.

## Layout

```
composeApp/src/commonMain/kotlin/net/afanasev/sudoku/
├─ engine/   generator, solvers, difficulty rating — pure Kotlin, no Compose
├─ game/     game state, rules, ViewModel
├─ data/     stats and saved-game persistence
└─ ui/       screens, components, colour tokens
```

All colours live in `ui/theme/SudokuColors.kt` as named tokens with light and dark palettes.
No screen references a literal colour, so the whole look can be retuned in that one file.

## Build and run

Requires JDK 17 (`JAVA_HOME=$(/usr/libexec/java_home -v 17)`).

```shell
# Android
./gradlew :composeApp:assembleDebug

# iOS — or open iosApp/iosApp.xcodeproj in Xcode and run
xcodebuild -project iosApp/iosApp.xcodeproj -scheme iosApp \
  -sdk iphonesimulator -destination 'platform=iOS Simulator,name=iPhone 17' build
```

### Running on a physical iOS device

Simulator builds need no signing. Installing on a device does, and the team ID is
developer-specific, so it is not checked in — `TEAM_ID` in `iosApp/Configuration/Config.xcconfig`
is deliberately empty. Supply your own:

```shell
echo 'TEAM_ID = XXXXXXXXXX' > iosApp/Configuration/Local.xcconfig
```

`Local.xcconfig` is gitignored, and `Config.xcconfig` pulls it in with an optional `#include?`
placed after the empty default, so a local value wins and a clone without the file still
configures. Your team ID is in Xcode under Settings → Accounts → Manage Certificates, or on the
Apple Developer membership page.

Without it the build fails with "Signing for iosApp requires a development team". Set it here
rather than picking a team in Xcode's UI — that writes `DEVELOPMENT_TEAM` straight into the
tracked `project.pbxproj` and breaks signing for everyone else.

### Toolchain constraints

The version ceiling is set by Android Gradle Plugin 8.x, which cannot be combined with Compose
Multiplatform 1.12+ (that requires AGP 9.1+) and does not run on Gradle 9.6+. Moving to AGP 9 means
splitting `composeApp` into a KMP library module plus a plain Android application module, since AGP 9
no longer allows the `com.android.application` and `kotlin.multiplatform` plugins in one module.
