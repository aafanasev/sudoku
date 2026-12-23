import { ComponentChildren } from 'preact'
import { strings } from '../constants/strings'
import {
  canErase,
  canUndo,
  canUseHint,
  GameState,
  hintsRemaining,
} from '../game/gameState'
import { EraseIcon, HintIcon, UndoIcon } from './icons'

type ButtonProps = {
  label: string
  isEnabled: boolean
  onClick: () => void
  children: ComponentChildren
}

const ActionButton = ({ label, isEnabled, onClick, children }: ButtonProps) => (
  <button
    type="button"
    disabled={!isEnabled}
    className="flex flex-1 select-none flex-col items-center gap-1.5 rounded-[14px] bg-surface py-3 text-xs active:bg-cell-selected disabled:text-muted"
    onClick={onClick}
  >
    {children}
    <span>{label}</span>
  </button>
)

type Props = {
  game: GameState
  onUndo: () => void
  onErase: () => void
  onHint: () => void
}

export const ActionBar = ({ game, onUndo, onErase, onHint }: Props) => (
  <div className="my-3 flex gap-2.5">
    <ActionButton
      label={strings.undo}
      isEnabled={canUndo(game)}
      onClick={onUndo}
    >
      <UndoIcon />
    </ActionButton>
    <ActionButton
      label={strings.erase}
      isEnabled={canErase(game)}
      onClick={onErase}
    >
      <EraseIcon />
    </ActionButton>
    <ActionButton
      label={`${strings.hint} (${hintsRemaining(game)})`}
      isEnabled={canUseHint(game)}
      onClick={onHint}
    >
      <HintIcon />
    </ActionButton>
  </div>
)
