import { useCallback, useEffect, useRef, useState } from 'preact/hooks'
import { Difficulty } from '../engine/difficulty'
import { requestPuzzle } from '../engine/requestPuzzle'
import { logGameResumed, logGameStarted, logOutcome } from '../lib/analytics'
import {
  clearSavedGame,
  loadSavedGame,
  recordLoss,
  recordWin,
  saveGame,
} from '../lib/storage'
import {
  finishNextCell,
  GameState,
  isOver,
  newGame,
  tick,
  withResolvedStatus,
} from './gameState'

/** The pause before each cell the game fills in by itself. */
const FINISH_STEP_MS = 120

const persist = (game: GameState) => {
  if (!isOver(game)) {
    // A game left while it fills itself in takes over again when resumed.
    saveGame({ ...game, status: 'playing' })
    return
  }
  if (game.status === 'won') recordWin(game.elapsedSeconds)
  else recordLoss()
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
  const lastRequest = useRef(0)
  // New games start on the level played last.
  const [difficulty, setDifficulty] = useState<Difficulty>(
    () => loadSavedGame()?.puzzle.difficulty ?? 'hard',
  )

  const show = useCallback((next: GameState | null) => {
    current.current = next
    setGame(next)
  }, [])

  const start = useCallback(
    async (level: Difficulty) => {
      const request = ++lastRequest.current
      setDifficulty(level)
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
    setDifficulty(saved.puzzle.difficulty)
    show(withResolvedStatus(saved))
    logGameResumed(saved)
    return true
  }, [show])

  const play = useCallback(
    (action: (game: GameState) => GameState) => {
      const before = current.current
      if (!before) return
      const after = action(before)
      if (after === before) return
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
    const timer = setInterval(() => play(finishNextCell), FINISH_STEP_MS)
    return () => clearInterval(timer)
  }, [isFinishing, play])

  return { game, difficulty, start, resume, play }
}
