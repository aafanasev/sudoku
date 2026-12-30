import { GameState, hintsRemaining, isOver } from '../game/gameState'

/** Only the live site reports, so development doesn't mix into the numbers. */
const PRODUCTION_HOSTNAME = 'sudoku.afanasev.net'

/** Every event the game reports. Firebase keeps a name forever once seen. */
type EventName =
  'game_started' | 'game_resumed' | 'game_won' | 'game_lost' | 'hint_used'

type EventParams = Record<string, string | number>

type Send = (name: EventName, params: EventParams) => void

const pageLoaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === 'complete') resolve()
    else window.addEventListener('load', () => resolve(), { once: true })
  })

// Firebase isn't needed to play, so it loads after the page has, in a chunk of
// its own. Offline or behind an ad blocker, the game goes on without it.
const startFirebase = async (): Promise<Send | null> => {
  if (window.location.hostname !== PRODUCTION_HOSTNAME) return null
  try {
    await pageLoaded()
    // Firebase comes from the cache, but fails without a network.
    if (!navigator.onLine) return null
    const { startAnalytics, startPerformance } = await import('./firebase')
    startPerformance()
    return await startAnalytics()
  } catch {
    return null
  }
}

let sender: Promise<Send | null> | undefined

/** Starts Firebase. Events logged before it is ready wait for it, in order. */
export const startReporting = () => (sender ??= startFirebase())

const log: Send = (name, params) => {
  startReporting().then((send) => send?.(name, params))
}

export const logGameStarted = (game: GameState) =>
  log('game_started', { difficulty: game.puzzle.difficulty })

export const logGameResumed = (game: GameState) =>
  log('game_resumed', { difficulty: game.puzzle.difficulty })

/** Reports what an action of the player led to, if it is worth an event. */
export const logOutcome = (before: GameState, after: GameState) => {
  if (after.hintsUsed > before.hintsUsed) {
    log('hint_used', { hints_remaining: hintsRemaining(after) })
  }
  if (isOver(after)) {
    log(after.status === 'won' ? 'game_won' : 'game_lost', {
      difficulty: after.puzzle.difficulty,
      duration_seconds: after.elapsedSeconds,
      hints_used: after.hintsUsed,
      mistakes: after.mistakes,
    })
  }
}
