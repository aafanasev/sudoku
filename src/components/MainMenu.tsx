import { useState } from 'preact/hooks'
import { strings } from '../constants/strings'
import { Difficulty } from '../engine/difficulty'
import { formatDuration } from '../lib/formatDuration'
import { loadSavedGame, loadStats } from '../lib/storage'
import { DifficultySheet } from './DifficultySheet'
import { ThemePicker } from './ThemePicker'

type Props = {
  animation: string
  difficulty: Difficulty
  onContinue: () => void
  onNewGame: (difficulty: Difficulty) => void
}

const StatRow = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between text-[15px]">
    <dt className="text-muted">{label}</dt>
    <dd className="font-medium tabular-nums">{value}</dd>
  </div>
)

export const MainMenu = ({
  animation,
  difficulty,
  onContinue,
  onNewGame,
}: Props) => {
  const [isPickingDifficulty, setIsPickingDifficulty] = useState(false)
  const stats = loadStats()
  const hasSavedGame = loadSavedGame() !== null

  return (
    <main
      className={`screen w-full max-w-[26rem] items-center justify-center px-7 ${animation}`}
    >
      <h1 className="text-[42px] font-bold leading-tight">{strings.title}</h1>

      <dl className="my-11 w-full space-y-3.5 rounded-2xl bg-surface p-5">
        <StatRow
          label={strings.bestTime}
          value={
            stats.bestTimeSeconds === null
              ? '--'
              : formatDuration(stats.bestTimeSeconds)
          }
        />
        <StatRow
          label={strings.gamesPlayed}
          value={String(stats.gamesPlayed)}
        />
        <StatRow label={strings.gamesWon} value={String(stats.gamesWon)} />
      </dl>

      {hasSavedGame && (
        <button
          type="button"
          className="button-primary mb-3"
          onClick={onContinue}
        >
          {strings.continueGame}
        </button>
      )}
      <button
        type="button"
        className={hasSavedGame ? 'button-secondary' : 'button-primary'}
        onClick={() => setIsPickingDifficulty(true)}
      >
        {hasSavedGame ? strings.newGame : strings.start}
      </button>

      <ThemePicker />

      {isPickingDifficulty && (
        <DifficultySheet
          selected={difficulty}
          onSelect={onNewGame}
          onDismiss={() => setIsPickingDifficulty(false)}
        />
      )}
    </main>
  )
}
