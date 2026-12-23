import { enterDigit, erase, GameState, moveSelection, undo } from './gameState'

type KeyPress = Pick<
  KeyboardEvent,
  'key' | 'code' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey' | 'repeat'
>

const ARROWS: Record<string, [rows: number, cols: number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
}

/** What a key does in the game, or null for keys the game leaves alone. */
export const actionForKey = (
  press: KeyPress,
): ((game: GameState) => GameState) | null => {
  if (press.ctrlKey || press.metaKey || press.altKey) {
    // By its place on the keyboard, so undo works in a Russian layout too.
    return press.code === 'KeyZ' && !press.shiftKey && !press.altKey
      ? undo
      : null
  }
  const arrow = ARROWS[press.key]
  if (arrow) return (game) => moveSelection(game, ...arrow)
  if (/^[1-9]$/.test(press.key)) {
    // Entering a digit twice clears it, so a held key must count once.
    return press.repeat ? null : (game) => enterDigit(game, Number(press.key))
  }
  return ['Backspace', 'Delete', '0'].includes(press.key) ? erase : null
}
