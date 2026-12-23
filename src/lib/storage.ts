import { DIFFICULTIES } from '../engine/difficulty'
import { CELL_COUNT } from '../engine/grid'
import { GameState } from '../game/gameState'

const STATS_KEY = 'stats'
const GAME_KEY = 'savedGame'

/** Lifetime record shown on the main menu. */
export type Stats = {
  gamesPlayed: number
  gamesWon: number
  bestTimeSeconds: number | null
}

const NO_STATS: Stats = { gamesPlayed: 0, gamesWon: 0, bestTimeSeconds: null }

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

export const loadStats = (): Stats => ({
  ...NO_STATS,
  ...(read(STATS_KEY) as Partial<Stats> | null),
})

export const recordWin = (elapsedSeconds: number) => {
  const stats = loadStats()
  write(STATS_KEY, {
    gamesPlayed: stats.gamesPlayed + 1,
    gamesWon: stats.gamesWon + 1,
    bestTimeSeconds: Math.min(
      stats.bestTimeSeconds ?? elapsedSeconds,
      elapsedSeconds,
    ),
  })
}

export const recordLoss = () => {
  const stats = loadStats()
  write(STATS_KEY, { ...stats, gamesPlayed: stats.gamesPlayed + 1 })
}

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
