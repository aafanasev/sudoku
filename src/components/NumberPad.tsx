import { strings } from '../constants/strings'
import { DIGITS } from '../engine/grid'
import { GameState, remaining } from '../game/gameState'

type Props = {
  game: GameState
  onDigit: (digit: number) => void
}

/** The digit keys, each with how many of that digit are still to be placed. */
export const NumberPad = ({ game, onDigit }: Props) => (
  <div className="flex gap-[5px]">
    {DIGITS.map((digit) => {
      const left = Math.max(0, remaining(game, digit))
      return (
        <button
          key={digit}
          type="button"
          aria-label={strings.digitKey(digit, left)}
          disabled={left === 0}
          className="flex flex-1 touch-manipulation select-none flex-col items-center rounded-xl bg-surface py-1 text-accent active:bg-cell-selected disabled:text-muted"
          onClick={() => onDigit(digit)}
        >
          <span className="key-digit font-normal">{digit}</span>
          <span className="h-[17px] text-sm leading-[17px] text-muted">
            {left || ''}
          </span>
        </button>
      )
    })}
  </div>
)
