import { strings } from '../constants/strings'
import { Difficulty } from '../engine/difficulty'
import { MAX_MISTAKES } from '../game/gameState'
import { formatDuration } from '../lib/formatDuration'

type Props = {
  hasWon: boolean
  difficulty: Difficulty
  elapsedSeconds: number
  /** The best time at this level before this game, or null for a first win. */
  previousBest: number | null
  onNewGame: () => void
  onMainMenu: () => void
}

export const ResultScreen = ({
  hasWon,
  difficulty,
  elapsedSeconds,
  previousBest,
  onNewGame,
  onMainMenu,
}: Props) => {
  const isNewBest = previousBest === null || elapsedSeconds < previousBest
  const previous = previousBest === null ? null : formatDuration(previousBest)

  return (
    <main className="screen enter-fade w-full max-w-[26rem] items-center justify-center px-7 text-center">
      <h1
        className={`mb-4 text-[32px] font-bold leading-tight ${hasWon ? '' : 'text-mistake'}`}
      >
        {hasWon ? strings.solved : strings.outOfMistakes}
      </h1>
      {hasWon ? (
        <>
          <p className="mb-1 text-[15px] text-muted">
            {strings.difficulty[difficulty]}
          </p>
          <p className="text-5xl font-light tabular-nums text-accent">
            {formatDuration(elapsedSeconds)}
          </p>
          <p
            className={`mt-2 text-[15px] tabular-nums ${isNewBest ? 'text-revealed' : 'text-muted'}`}
          >
            {isNewBest
              ? strings.newBestTime(previous)
              : `${strings.best} ${previous}`}
          </p>
        </>
      ) : (
        <p className="text-[15px] text-muted">
          {strings.mistakesUsed(MAX_MISTAKES)}
        </p>
      )}
      <button
        type="button"
        className="button-primary mb-3 mt-12"
        onClick={onNewGame}
      >
        {strings.newGame}
      </button>
      <button type="button" className="button-secondary" onClick={onMainMenu}>
        {strings.mainMenu}
      </button>
    </main>
  )
}
