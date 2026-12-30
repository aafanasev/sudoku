import { strings } from '../constants/strings'
import { DIFFICULTIES, Difficulty, LEVELS } from '../engine/difficulty'
import { formatDuration } from '../lib/formatDuration'
import { loadStats } from '../lib/storage'
import { BottomSheet } from './BottomSheet'

type Props = {
  onSelect: (difficulty: Difficulty) => void
  onDismiss: () => void
}

/** Lets the player pick the level of a new game, and shows the time to beat. */
export const DifficultySheet = ({ onSelect, onDismiss }: Props) => {
  const { bestTimes } = loadStats()

  return (
    <BottomSheet labelledBy="sheet-title" onDismiss={onDismiss}>
      <h2 id="sheet-title" className="mb-4 text-center text-xl font-bold">
        {strings.newGame}
      </h2>
      <div className="space-y-2.5">
        {DIFFICULTIES.map((difficulty) => {
          const best = bestTimes[difficulty]
          return (
            <button
              key={difficulty}
              type="button"
              className="level"
              onClick={() => onSelect(difficulty)}
            >
              <span className="text-left leading-tight">
                {strings.difficulty[difficulty]}
                <span className="mt-0.5 block text-[13px] font-normal text-muted">
                  {strings.clues(LEVELS[difficulty].targetGivens)}
                </span>
              </span>
              {best !== undefined && (
                <span className="text-[15px] font-normal tabular-nums">
                  <span className="text-muted">{strings.best}</span>{' '}
                  {formatDuration(best)}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </BottomSheet>
  )
}
