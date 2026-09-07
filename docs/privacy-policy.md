# Privacy Policy for Sudoku

**Last updated:** 6 September 2026

This policy explains what the Sudoku mobile app ("the app") collects, why, and what your choices
are. It is written to describe the app as it actually behaves; if the app changes, this document
changes with it.

The app is published by Anatolii Afanasev ("we", "us"). Contact: **[CONTACT EMAIL]**.

## The short version

- There are no accounts. We never ask for your name, email address, phone number, or any other
  detail that identifies you.
- There are no ads, no in-app purchases, and no advertising identifier. We do not track you across
  other apps or websites, and we do not sell or share data with data brokers.
- Your puzzles, progress, and statistics are stored **on your device**.
- We collect anonymous, aggregated gameplay statistics and crash reports so we can tell whether the
  game works and whether its difficulty levels are fair.

## What stays on your device

The app saves two things locally, using the standard storage your operating system provides
(`SharedPreferences` on Android, `NSUserDefaults` on iOS):

- **The game in progress** — the puzzle, your entries, elapsed time, mistakes, and hints used, so
  that "Continue" works after you close the app.
- **Your lifetime record** — games played, games won, and your best time.

This data is never transmitted to us. It is removed when you uninstall the app.

One caveat worth stating plainly: on Android, the app permits standard system backup, so this local
data may be included in your device's automatic backup to your own Google account. On iOS it may
likewise be included in your iCloud device backup. Those backups are controlled by you through your
operating system's settings and are governed by Google's and Apple's privacy policies, not ours. We
have no access to them.

## What is sent off your device

We use two Google Firebase services. Google acts as our data processor.

### Google Analytics for Firebase

The app reports five gameplay events. This is the complete list — there are no others:

| Event | What it records |
|---|---|
| `game_started` | A new game began, and at which difficulty |
| `game_resumed` | A saved game was continued, and at which difficulty |
| `game_won` | Difficulty, how long the game took, hints used, mistakes made |
| `game_lost` | Difficulty, how long the game took, hints used |
| `hint_used` | How many hints remained |

None of these contain anything about you. They describe a puzzle session.

Alongside these, Firebase automatically collects a standard technical set: a randomly generated
**app instance ID** (an identifier for the installation, not for you), your device model, operating
system version, app version, device language, and an approximate country or region derived from
your IP address. It also records basic session and engagement counts.

We deliberately **do not** collect the advertising identifier (Android Advertising ID or Apple
IDFA). The permission is removed from the Android build and collection is disabled on both
platforms.

### Firebase Crashlytics

If the app crashes, a report is sent containing the stack trace, the app and operating system
version, the state of the device at the time of the crash, and a Crashlytics installation
identifier. This tells us what broke. It contains no personal information and no content from your
saved games.

## Why we collect it

To keep the app working and to judge whether its difficulty ratings are honest — for example,
whether "Hard" puzzles are actually being completed, and how often players need hints. Under the
GDPR we rely on our legitimate interest in maintaining and improving the app. We do not use this
data for advertising, profiling, or automated decisions about you.

## Who else sees it

Only Google, acting on our instructions to provide these services. Data is processed on Google's
servers, which are located in the United States and other countries. See Google's privacy policy at
<https://policies.google.com/privacy> and Firebase's data-handling documentation at
<https://firebase.google.com/support/privacy>.

We do not sell your data, share it for advertising, or transfer it to anyone else.

## How long it is kept

Analytics event data is retained according to our Firebase retention setting, then deleted
automatically. Crash reports are retained for approximately 90 days. Data stored on your device is
kept until you delete the app.

## Your rights and choices

**Stopping collection.** Uninstalling the app stops all collection permanently. You may also reset
or limit the identifiers your operating system provides through your device's privacy settings.

**Access and deletion.** If you are in the EEA, the UK, California, or another region with such
rights, you may request access to or deletion of data relating to you. We want to be honest about a
practical limit here: the data we hold is pseudonymous and cannot be linked back to a named person,
so we usually cannot identify which records are yours in order to act on a request. Deleting the app
achieves the same result immediately and with certainty. If you contact us we will do what we can
and explain what is and is not possible.

## Permissions

The app itself requests no sensitive permissions — no camera, microphone, contacts, files, or
location. The permissions you may see listed (network access and wake lock) are required by the
Firebase libraries to send analytics and crash reports.

## Children

The app is a puzzle game suitable for general audiences, but it is not directed at children, and we
do not knowingly collect data from children under 13 (or the equivalent age in your country). If you
believe a child has provided us data, contact us and we will delete what we can identify.

## Changes

If we change what the app collects, we will update this page and its "last updated" date. Material
changes will be noted in the app's store listing release notes.

## Contact

Questions about this policy: **[CONTACT EMAIL]**
