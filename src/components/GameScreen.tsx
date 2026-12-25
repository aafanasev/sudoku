import { useEffect } from 'preact/hooks'
import { strings } from '../constants/strings'
import {
  enterDigit,
  erase,
  finish,
  GameState,
  MAX_MISTAKES,
  revealHint,
  select,
  undo,
} from '../game/gameState'
import { actionForKey } from '../game/keyboard'
import { formatDuration } from '../lib/formatDuration'
import { ActionBar } from './ActionBar'
import { BackIcon } from './icons'
import { NumberPad } from './NumberPad'
import { SudokuGrid } from './SudokuGrid'

type Props = {
  animation: string
  game: GameState | null
  onPlay: (action: (game: GameState) => GameState) => void
  onExit: () => void
}

const Generating = () => (
  <div
    role="status"
    className="flex flex-1 flex-col items-center justify-center gap-4 text-sm text-muted"
  >
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-outline border-t-accent" />
    {strings.generating}
  </div>
)

export const GameScreen = ({ animation, game, onPlay, onExit }: Props) => {
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      const action = actionForKey(event)
      if (!action) return
      event.preventDefault()
      onPlay(action)
    }
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [onPlay])

  return (
    <main className={`screen game select-none ${animation}`}>
      <header className="mb-4 px-2.5">
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            aria-label={strings.back}
            className="-m-1 rounded-full p-2.5 text-accent active:opacity-70"
            onClick={onExit}
          >
            <BackIcon />
          </button>
          {game && (
            <h1 className="text-[15px] font-medium">
              {strings.difficulty[game.puzzle.difficulty]}
            </h1>
          )}
        </div>
        {game && (
          <div className="flex justify-between text-sm text-muted">
            <span className={game.mistakes > 0 ? 'text-mistake' : ''}>
              {strings.mistakes(game.mistakes, MAX_MISTAKES)}
            </span>
            <span
              role="timer"
              aria-label={strings.time}
              className="tabular-nums"
            >
              {formatDuration(game.elapsedSeconds)}
            </span>
          </div>
        )}
      </header>
      {game ? (
        <>
          <SudokuGrid
            game={game}
            onSelect={(index) => onPlay((current) => select(current, index))}
          />
          <ActionBar
            game={game}
            onUndo={() => onPlay(undo)}
            onErase={() => onPlay(erase)}
            onFinish={() => onPlay(finish)}
            onHint={() => onPlay((current) => revealHint(current))}
          />
          <NumberPad
            game={game}
            onDigit={(digit) => onPlay((current) => enterDigit(current, digit))}
          />
        </>
      ) : (
        <Generating />
      )}
    </main>
  )
}
