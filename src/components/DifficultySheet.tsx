import { useEffect, useRef } from 'preact/hooks'
import { strings } from '../constants/strings'
import { DIFFICULTIES, Difficulty, LEVELS } from '../engine/difficulty'

type Props = {
  selected: Difficulty
  onSelect: (difficulty: Difficulty) => void
  onDismiss: () => void
}

/** Lets the player pick the level a new game is generated at. */
export const DifficultySheet = ({ selected, onSelect, onDismiss }: Props) => {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialog.current?.showModal()
    dialog.current
      ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
      ?.focus()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={onDismiss}
      onClick={(event) => {
        // A click on the backdrop also targets the dialog, but outside its box.
        const box = event.currentTarget.getBoundingClientRect()
        const isInside =
          event.clientX >= box.left &&
          event.clientX <= box.right &&
          event.clientY >= box.top &&
          event.clientY <= box.bottom
        if (event.target === event.currentTarget && !isInside) onDismiss()
      }}
    >
      <h2 id="sheet-title" className="mb-4 text-center text-xl font-bold">
        {strings.newGame}
      </h2>
      <div className="space-y-2.5">
        {DIFFICULTIES.map((difficulty) => {
          const isSelected = difficulty === selected
          return (
            <button
              key={difficulty}
              type="button"
              aria-pressed={isSelected}
              className={`flex h-[60px] w-full items-center justify-between rounded-[14px] px-[18px] active:opacity-70 ${
                isSelected
                  ? 'bg-cell-same-digit font-semibold'
                  : 'bg-background font-medium'
              }`}
              onClick={() => onSelect(difficulty)}
            >
              <span>{strings.difficulty[difficulty]}</span>
              <span className="text-sm font-normal text-muted">
                {strings.clues(LEVELS[difficulty].targetGivens)}
              </span>
            </button>
          )
        })}
      </div>
    </dialog>
  )
}
