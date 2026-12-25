import { ComponentChildren } from 'preact'
import { strings } from '../constants/strings'
import {
  canErase,
  canFinish,
  canUndo,
  canUseHint,
  GameState,
  hintsRemaining,
} from '../game/gameState'
import { EraseIcon, FinishIcon, HintIcon, UndoIcon } from './icons'

type ButtonProps = {
  label: string
  isEnabled: boolean
  isPrimary?: boolean
  onClick: () => void
  children: ComponentChildren
}

const ActionButton = ({
  label,
  isEnabled,
  isPrimary = false,
  onClick,
  children,
}: ButtonProps) => (
  <button
    type="button"
    disabled={!isEnabled}
    className={`flex flex-1 flex-col items-center gap-1.5 rounded-[14px] py-3 text-xs ${
      isPrimary
        ? 'bg-accent text-on-accent active:opacity-70'
        : 'bg-surface active:bg-cell-selected disabled:text-muted'
    }`}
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
  onFinish: () => void
  onHint: () => void
}

export const ActionBar = ({
  game,
  onUndo,
  onErase,
  onFinish,
  onHint,
}: Props) => (
  <div className="my-3 flex gap-2.5">
    <ActionButton
      label={strings.undo}
      isEnabled={canUndo(game)}
      onClick={onUndo}
    >
      <UndoIcon />
    </ActionButton>
    {/* Finish takes the place of Erase, which has no mistakes left to clear. Not
        of Hint, where a quick second tap would finish the game by accident. */}
    {game.status === 'finishing' || canFinish(game) ? (
      <ActionButton
        key="finish"
        label={strings.finish}
        isEnabled={game.status === 'playing'}
        isPrimary
        onClick={onFinish}
      >
        <FinishIcon />
      </ActionButton>
    ) : (
      <ActionButton
        key="erase"
        label={strings.erase}
        isEnabled={canErase(game)}
        onClick={onErase}
      >
        <EraseIcon />
      </ActionButton>
    )}
    <ActionButton
      label={`${strings.hint} (${hintsRemaining(game)})`}
      isEnabled={canUseHint(game)}
      onClick={onHint}
    >
      <HintIcon />
    </ActionButton>
  </div>
)
