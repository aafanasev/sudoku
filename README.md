<img src="public/logo192.png" alt="" width="96" height="96">

# Sudoku

**https://sudoku.afanasev.net**: an endless Sudoku game for the browser, in English and Russian.
Puzzles are generated on the player's device, so there are no bundled levels, and after the first
visit the game works offline.

## Rules

- A new game opens with the most common digit on the board highlighted, or the lowest one if several
  are equally common.
- Three mistakes end the game. A wrong entry stays on the board in red and can be overwritten.
- Three hints per game, each revealing one correct cell.
- Erase clears the selected cell. Entering the digit already in a cell clears it too.
- Completing a row, column or box lights up its cells, spreading from the digit just entered,
  except while Finish fills in the board.
- Undo steps back through your entries. It doesn't refund mistakes or hints.
- Once every empty cell has a single possible digit and there are no mistakes on the board, Finish
  takes the place of Erase. It stops the clock and fills in the rest, and the board takes no more
  input.
- The best time is kept for each level. The level picker and the screen after a win show it.
- A game counts as played once a first cell is filled in, by a digit or a hint. Opening a game or
  selecting cells doesn't count, and neither does continuing a game.
- The clock stops when the game is off screen or the tab is hidden.

On a keyboard, arrows move the selection, `1`–`9` enter a digit, `Backspace`, `Delete` or `0` erase,
and `Ctrl+Z` / `Cmd+Z` undoes.

## Development

Needs Node.js 22. The app is written in TypeScript and Preact, with Vite and Tailwind CSS.

```bash
npm install
npm start      # development server
npm test       # unit tests
npm run lint   # formatting check (Prettier)
npm run build  # type check and production build in build/
npm run pack   # formatting, tests, new version number and a build in docs/
```

GitHub Pages serves the site from the `docs/` folder of `main`. To release a new version, run
`npm run pack` and push the result to `main`. A tag and a GitHub release are then created
automatically. `docs/` is replaced by every build, so files that must be on the site, such as
`CNAME`, belong in `public/`.

### Layout

```
src/engine/      generator, solvers, difficulty levels (no UI)
src/game/        game state and rules, keyboard, the hook that runs a game
src/lib/         saved game, statistics and theme in localStorage, analytics
src/components/  screens and their parts
src/constants/   all player-facing text, in English and Russian
```

All colours are tokens at the top of `src/index.css`, with a light and a dark value each. The theme
follows the player's system unless they pick light or dark in the main menu. The language always
follows the system.

### Offline play and updates

A service worker caches the build on the first visit, and later visits load from that cache. The
build generates it with Workbox (`vite.config.js`), and `src/lib/serviceWorker.ts` registers it.
`npm start` doesn't use it. To try it, run `npm run build` and `npm run preview`.

- A new version downloads in the background on a visit or on returning to the app. It takes over
  with a reload, only in the main menu with the level picker closed. If a game is on, it waits until
  the player is back in the menu, or until the next start of the app.
- Every file is checked against its checksum before it is cached. If one doesn't match, players keep
  the previous version until a later visit.
- Never rename `service-worker.js`: browsers look for new versions at that address.
- To switch it off after a bad release, remove the `serviceWorker()` plugin from `vite.config.js` and
  the `startServiceWorker()` call, put this in `public/service-worker.js`, and release:

```js
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll())
      .then((tabs) => tabs.forEach((tab) => tab.navigate(tab.url))),
  )
})
```

### Analytics

The live site reports to Firebase Analytics and Performance Monitoring. The SDK loads after the page
has, and the game works without it. Games opened offline aren't reported. Performance Monitoring
records page loads and network requests on its own. The game's own events are in
`src/lib/analytics.ts`:

| Event                          | Parameters                                                 |
| ------------------------------ | ---------------------------------------------------------- |
| `game_started`, `game_resumed` | `difficulty`                                               |
| `game_won`, `game_lost`        | `difficulty`, `duration_seconds`, `hints_used`, `mistakes` |
| `hint_used`                    | `hints_remaining`                                          |

### Puzzle generation

1. A complete, valid grid is built by randomised backtracking.
2. Clues are removed one at a time, keeping only removals that leave the solution unique.
3. The result is rated by solving it the way a player would, and kept only if it needs the
   techniques of its level. After 100 tries, the puzzle nearest to the level is
   used.

Clue count alone says little about difficulty, so `src/engine/difficulty.ts` pairs it with a band of
techniques:

| Level  | Target clues | Hardest technique needed            |
| ------ | -----------: | ----------------------------------- |
| Easy   |           34 | naked or hidden single              |
| Medium |           28 | hidden single to naked pair         |
| Hard   |           24 | locked candidates to X-Wing         |
| Expert |           20 | hidden pair, naked triple or X-Wing |

Generation runs in a web worker, behind a loading indicator.
