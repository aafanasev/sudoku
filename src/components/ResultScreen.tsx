import { strings } from '../constants/strings'
import { MAX_MISTAKES } from '../game/gameState'
import { formatDuration } from '../lib/formatDuration'
import { loadStats } from '../lib/storage'

type Props = {
  hasWon: boolean
  elapsedSeconds: number
  onNewGame: () => void
  onMainMenu: () => void
}

export const ResultScreen = ({
  hasWon,
  elapsedSeconds,
  onNewGame,
  onMainMenu,
}: Props) => {
  // The win is already recorded, so the best time is this one if it was beaten.
  const isNewBestTime = hasWon && loadStats().bestTimeSeconds === elapsedSeconds

  return (
    <main className="screen enter-fade w-full max-w-[26rem] items-center justify-center px-7 text-center">
      <h1
        className={`mb-4 text-[32px] font-bold leading-tight ${hasWon ? '' : 'text-mistake'}`}
      >
        {hasWon ? strings.solved : strings.outOfMistakes}
      </h1>
      {hasWon ? (
        <p className="text-5xl font-light tabular-nums text-accent">
          {formatDuration(elapsedSeconds)}
        </p>
      ) : (
        <p className="text-[15px] text-muted">
          {strings.mistakesUsed(MAX_MISTAKES)}
        </p>
      )}
      {isNewBestTime && (
        <p className="mt-2 text-[15px] text-revealed">{strings.newBestTime}</p>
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
