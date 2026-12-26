import { DIFFICULTIES, Difficulty } from '../engine/difficulty'
import { CELL_COUNT } from '../engine/grid'
import { GameState } from '../game/gameState'

const STATS_KEY = 'stats'
const GAME_KEY = 'savedGame'
// Also read by the script in index.html.
const THEME_KEY = 'theme'

export const THEMES = ['system', 'light', 'dark'] as const

export type Theme = (typeof THEMES)[number]

/** Lifetime record. A level that was never won has no best time. */
export type Stats = {
  gamesPlayed: number
  gamesWon: number
  bestTimes: Partial<Record<Difficulty, number>>
}

/** Up to v1.9.0 there was a single best time, saved without its level. */
type SavedStats = Partial<Stats> & { bestTimeSeconds?: number | null }

// Storage can be blocked or full, and the game stays playable without it.
const read = (key: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Nothing to recover: this change just isn't remembered.
  }
}

export const loadStats = (): Stats => {
  const saved = read(STATS_KEY) as SavedStats | null
  // The fastest win over all levels was most likely an easy game.
  const easy = saved?.bestTimeSeconds
  return {
    gamesPlayed: saved?.gamesPlayed ?? 0,
    gamesWon: saved?.gamesWon ?? 0,
    bestTimes: saved?.bestTimes ?? (easy == null ? {} : { easy }),
  }
}

/** Counts a game as played, however it ends. */
export const recordPlayed = () => {
  const stats = loadStats()
  write(STATS_KEY, { ...stats, gamesPlayed: stats.gamesPlayed + 1 })
}

export const recordWin = (difficulty: Difficulty, elapsedSeconds: number) => {
  const stats = loadStats()
  const best = stats.bestTimes[difficulty] ?? elapsedSeconds
  write(STATS_KEY, {
    ...stats,
    gamesWon: stats.gamesWon + 1,
    bestTimes: {
      ...stats.bestTimes,
      [difficulty]: Math.min(best, elapsedSeconds),
    },
  })
}

/** The player's theme, which is the system's until they pick another. */
export const loadTheme = (): Theme => {
  const saved = read(THEME_KEY)
  return THEMES.find((theme) => theme === saved) ?? 'system'
}

export const saveTheme = (theme: Theme) => write(THEME_KEY, theme)

const isGrid = (value: unknown) =>
  Array.isArray(value) && value.length === CELL_COUNT

/** The unfinished game, or null if there is none or it can't be read. */
export const loadSavedGame = (): GameState | null => {
  const game = read(GAME_KEY) as GameState | null
  const isUsable =
    game?.status === 'playing' &&
    isGrid(game.cells) &&
    isGrid(game.puzzle?.givens) &&
    isGrid(game.puzzle?.solution) &&
    DIFFICULTIES.includes(game.puzzle.difficulty) &&
    Array.isArray(game.revealed) &&
    Array.isArray(game.history)
  return isUsable ? game : null
}

export const saveGame = (game: GameState) => write(GAME_KEY, game)

export const clearSavedGame = () => {
  try {
    localStorage.removeItem(GAME_KEY)
  } catch {
    // Storage is blocked, so there was no saved game to remove.
  }
}
