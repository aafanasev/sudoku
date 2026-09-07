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
├─ ui/       screens, components, colour tokens
└─ analytics/ the event vocabulary, one `expect fun createAnalytics()`
```

All colours live in `ui/theme/SudokuColors.kt` as named tokens with light and dark palettes.
No screen references a literal colour, so the whole look can be retuned in that one file.

## Languages

English and Russian, picked from the OS language with English as the fallback. Every player-facing
string lives in `commonMain/composeResources/values/strings.xml`, translated in `values-ru/`, and is
read through the generated `net.afanasev.sudoku.resources.Res` accessors.

Adding a language means a new `values-<code>/strings.xml` plus the code in two platform manifests:
`androidMain/res/xml/locales_config.xml` and `CFBundleLocalizations` in `iosApp/iosApp/Info.plist`.
iOS resolves the app's language against that plist, so a language missing there is never offered.

Counts that inflect go through `<plurals>`; Russian needs `one`, `few` and `many` where English needs
only `one` and `other`. Difficulty names are mapped in `ui/DifficultyLabel.kt` rather than stored on
the engine enum, and analytics reports the enum constant so reports do not split by locale.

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

## Analytics and crash reporting

Google Analytics for Firebase. The event vocabulary is a sealed hierarchy in
`analytics/Analytics.kt` — Firebase keeps an event name permanently once it has seen it, and a typo
is indistinguishable from a new event, so names are declared in one closed set rather than written
as strings at call sites.

| Event | Parameters |
|---|---|
| `game_started` | `difficulty` |
| `game_resumed` | `difficulty` |
| `game_won` | `difficulty`, `duration_seconds`, `hints_used`, `mistakes` |
| `game_lost` | `difficulty`, `duration_seconds`, `hints_used` |
| `hint_used` | `hints_remaining` |

Android talks to the Firebase SDK directly. iOS does not: the shared framework never links against
Firebase, and `iOSApp.swift` installs a sink at launch that forwards events to the Firebase iOS SDK.
That keeps Kotlin/Native out of Firebase's link step entirely, and events logged before the sink
arrives are dropped rather than crashing.

### Crash reporting

Firebase Crashlytics, and it needs no application code — the Android SDK installs an uncaught
exception handler and the iOS SDK installs signal handlers, both off the `FirebaseApp` the analytics
setup already configures. There is deliberately no shared abstraction over it, because nothing calls
one; add a `CrashReporter` expect/actual only when custom keys or non-fatal reports are wanted.

Unhandled Kotlin exceptions are covered on both sides: on Android they reach the handler directly,
and on iOS Kotlin/Native aborts, which Crashlytics records as a SIGABRT.

Symbolication is the part that needs care:

- `ComposeApp` is a **static** framework, so Kotlin frames are linked into the app binary and are
  covered by the app's own dSYM. No separate framework upload is needed.
- The `Upload Crashlytics dSYMs` build phase runs Firebase's `run` script from the resolved package
  checkout, last in the phase list so the dSYM already exists.
- Only the Release configuration sets `DEBUG_INFORMATION_FORMAT = dwarf-with-dsym`; Debug builds
  produce no dSYM, so the phase logs a warning and skips. That is expected.
- `binaryOption("bundleId", ...)` on the framework stamps the real bundle identifier into
  Kotlin/Native's crash metadata. Without it the compiler warns and falls back to the framework name.

To confirm reporting end to end, force a crash and relaunch — Crashlytics uploads on the next start,
never during the crashing run.

### Firebase configuration

Both config files identify one specific Firebase project, so — like `TEAM_ID` — they are gitignored
rather than checked in. Download them from the Firebase console and place them:

```
composeApp/google-services.json          # Android app,  package net.afanasev.sudoku
iosApp/iosApp/GoogleService-Info.plist    # iOS app,      bundle  net.afanasev.sudoku.Sudoku
```

Note the two identifiers differ by the trailing `.Sudoku`; Firebase registers them as two apps under
one project.

The iOS path matters. `iosApp/iosApp/` is a synchronized folder group, so anything placed inside it
joins the target automatically — the plist needs no Xcode step, but a copy sitting anywhere else is
silently left out of the app bundle and only shows up as a crash on launch.

Without `google-services.json` the Android build fails in the `google-services` plugin. Without the
plist, `FirebaseApp.configure()` raises at launch.

The Firebase iOS SDK itself *is* tracked — the package reference in `project.pbxproj` and the pinned
`Package.resolved` are both committed — so Xcode resolves `FirebaseAnalytics` on open with no manual
step.

### Toolchain constraints

The version ceiling is set by Android Gradle Plugin 8.x, which cannot be combined with Compose
Multiplatform 1.12+ (that requires AGP 9.1+) and does not run on Gradle 9.6+. Moving to AGP 9 means
splitting `composeApp` into a KMP library module plus a plain Android application module, since AGP 9
no longer allows the `com.android.application` and `kotlin.multiplatform` plugins in one module.

## Secret masking

`SavedGame.solution` is annotated `@Secret`, so the generated `toString()` prints
`solution=■■■` instead of the completed grid. The masking is done by
[Sekret](https://github.com/aafanasev/sekret), a Kotlin compiler plugin that rewrites `toString()`
at the IR level — there is no runtime check to bypass and no cost in the hot path. Nothing logs a
`SavedGame` today; the annotation is there so that a crash report or a debug log added later cannot
hand a player the answer.

Two things to know about how it is wired:

- The annotation is declared locally in `Secret.kt` rather than pulled from
  `net.afanasev:sekret-annotation`, which is published as a JVM-only artifact and so cannot be a
  `commonMain` dependency. It has `SOURCE` retention, so it needs no runtime dependency at all —
  `sekret { annotations = ... }` in `composeApp/build.gradle.kts` points the plugin at it.
- The plugin applies only to JVM and Android compilations, so the mask is present in the Android
  build and absent from the iOS framework. Serialization is unaffected on both: the persisted JSON
  still contains the solution, which is the point of saving it.
