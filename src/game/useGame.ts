import { useCallback, useEffect, useRef, useState } from 'preact/hooks'
import { Difficulty } from '../engine/difficulty'
import { EMPTY } from '../engine/grid'
import { requestPuzzle } from '../engine/requestPuzzle'
import { logGameResumed, logGameStarted, logOutcome } from '../lib/analytics'
import {
  clearSavedGame,
  loadSavedGame,
  loadStats,
  recordPlayed,
  recordWin,
  saveGame,
} from '../lib/storage'
import {
  finishNextCell,
  GameState,
  isOver,
  newGame,
  startsCounting,
  tick,
} from './gameState'

/** The pause before each cell the game fills in by itself. */
const FINISH_STEP_MS = 250

/** How long the full board stays before the result, so the last cell is seen. */
const FULL_BOARD_MS = 800

const persist = (game: GameState) => {
  if (!isOver(game)) {
    // Leaving while the game finishes itself gives the board back to the player.
    saveGame({ ...game, status: 'playing' })
    return
  }
  if (game.status === 'won') {
    recordWin(game.puzzle.difficulty, game.elapsedSeconds)
  }
  clearSavedGame()
}

/**
 * Owns the game in progress: generation, the clock, and saving. The clock runs
 * only while the game is on screen and the page is visible.
 */
export const useGame = (isOnScreen: boolean) => {
  // The ref is the current game. State only mirrors it for rendering, so two
  // inputs that arrive before a render don't overwrite each other.
  const current = useRef<GameState | null>(null)
  const [game, setGame] = useState<GameState | null>(null)
  // The best time at the level before the last win, which may have replaced it.
  const [previousBest, setPreviousBest] = useState<number | null>(null)
  const lastRequest = useRef(0)

  const show = useCallback((next: GameState | null) => {
    current.current = next
    setGame(next)
  }, [])

  const start = useCallback(
    async (level: Difficulty) => {
      const request = ++lastRequest.current
      show(null)
      const puzzle = await requestPuzzle(level)
      if (request !== lastRequest.current) return
      const started = newGame(puzzle)
      persist(started)
      logGameStarted(started)
      show(started)
    },
    [show],
  )

  /** Restores the saved game. Returns false when there is none. */
  const resume = useCallback(() => {
    const saved = loadSavedGame()
    if (!saved) return false
    lastRequest.current++
    show(saved)
    logGameResumed(saved)
    return true
  }, [show])

  const play = useCallback(
    (action: (game: GameState) => GameState) => {
      const before = current.current
      if (!before) return
      let after = action(before)
      if (after === before) return
      if (startsCounting(before, after)) {
        recordPlayed()
        after = { ...after, isCounted: true }
      }
      if (after.status === 'won') {
        const { bestTimes } = loadStats()
        setPreviousBest(bestTimes[after.puzzle.difficulty] ?? null)
      }
      persist(after)
      logOutcome(before, after)
      show(after)
    },
    [show],
  )

  const isPlaying = isOnScreen && game?.status === 'playing'

  useEffect(() => {
    if (!isPlaying) return

    // A tick isn't saved, so the elapsed time is saved when play is interrupted.
    const save = () => {
      if (current.current?.status === 'playing') saveGame(current.current)
    }
    const timer = setInterval(() => {
      if (current.current && !document.hidden) show(tick(current.current))
    }, 1000)
    document.addEventListener('visibilitychange', save)
    window.addEventListener('pagehide', save)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', save)
      window.removeEventListener('pagehide', save)
      save()
    }
  }, [isPlaying, show])

  const isFinishing = isOnScreen && game?.status === 'finishing'

  useEffect(() => {
    if (!isFinishing) return
    const isFull = !game.cells.includes(EMPTY)
    const timer = setTimeout(
      () => play(finishNextCell),
      isFull ? FULL_BOARD_MS : FINISH_STEP_MS,
    )
    return () => clearTimeout(timer)
  }, [isFinishing, game?.cells, play])

  return { game, previousBest, start, resume, play }
}
