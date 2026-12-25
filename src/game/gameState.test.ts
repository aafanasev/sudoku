import { describe, expect, it } from 'vitest'
import { CELLS, EMPTY } from '../engine/grid'
import {
  canErase,
  canUndo,
  canUseHint,
  enterDigit,
  erase,
  finishNextCell,
  GameState,
  hintsRemaining,
  isMistake,
  moveSelection,
  newGame,
  remaining,
  revealHint,
  select,
  tick,
  undo,
  withResolvedStatus,
} from './gameState'
import { actionForKey } from './keyboard'

const solution = CELLS.map((index) => {
  const row = Math.floor(index / 9)
  return ((row * 3 + Math.floor(row / 3) + (index % 9)) % 9) + 1
})

// The first five cells of two rows are empty. They need 1, 2, 3, 4, 5 and
// 4, 5, 6, 7, 8, and aren't all obvious until the first row is full.
const start = newGame({
  givens: solution.map((digit, i) => (i < 18 && i % 9 < 5 ? EMPTY : digit)),
  solution,
  difficulty: 'easy',
})

const enterAt = (game: GameState, index: number, digit: number) =>
  enterDigit(select(game, index), digit)

const withGaps = (count: number) =>
  newGame({
    ...start.puzzle,
    givens: solution.map((digit, index) => (index < count ? EMPTY : digit)),
  })

describe('entering digits', () => {
  it('wins once every cell is right', () => {
    expect(enterAt(withGaps(1), 0, 1).status).toBe('won')
  })

  it('counts mistakes and loses at the third', () => {
    let game = enterAt(start, 0, 2)
    expect(isMistake(game, 0)).toBe(true)
    expect(game.mistakes).toBe(1)
    game = enterAt(game, 0, 3)
    expect(game.status).toBe('playing')
    game = enterAt(game, 0, 4)
    expect(game.status).toBe('lost')
    expect(enterAt(game, 0, 1)).toBe(game)
  })

  it('clears the cell when its digit is entered again', () => {
    // Two rows of gaps, so that the entered digit has places left.
    const game = enterAt(enterAt(withGaps(18), 0, 1), 0, 1)
    expect(game.cells[0]).toBe(EMPTY)
    expect(game.mistakes).toBe(0)
  })

  it('refuses givens, digits already placed nine times, and no selection', () => {
    expect(enterDigit(start, 1)).toBe(start)
    const onGiven = select(start, 80)
    expect(enterDigit(onGiven, 1)).toBe(onGiven)
    expect(remaining(start, 9)).toBe(0)
    const onEmpty = select(start, 0)
    expect(enterDigit(onEmpty, 9)).toBe(onEmpty)
  })
})

describe('erase, undo and hints', () => {
  it('erases an entry without refunding its mistake', () => {
    const game = enterAt(start, 0, 2)
    expect(canErase(game)).toBe(true)
    const erased = erase(game)
    expect(erased.cells[0]).toBe(EMPTY)
    expect(erased.mistakes).toBe(1)
    expect(canErase(erased)).toBe(false)
  })

  it('undoes entries one by one, and follows them with the selection', () => {
    const game = select(enterAt(enterAt(start, 0, 2), 0, 1), 3)
    const once = undo(game)
    expect(once.cells[0]).toBe(2)
    expect(once.selectedIndex).toBe(0)
    const twice = undo(once)
    expect(twice.cells[0]).toBe(EMPTY)
    expect(canUndo(twice)).toBe(false)
  })

  it('reveals three correct cells, fixing mistakes too', () => {
    let game = enterAt(start, 0, 2)
    for (let i = 0; i < 3; i++) game = revealHint(game, () => 0)
    expect(game.cells.slice(0, 4)).toEqual([1, 2, 3, EMPTY])
    expect(hintsRemaining(game)).toBe(0)
    expect(canUseHint(game)).toBe(false)
    expect(revealHint(game)).toBe(game)
  })

  it('keeps a revealed cell when the move under it is undone', () => {
    const game = revealHint(enterAt(start, 0, 2), () => 0)
    expect(undo(game).cells[0]).toBe(1)
  })

  it('wins when a hint fills the last cell', () => {
    expect(revealHint(withGaps(1)).status).toBe('won')
  })
})

describe('finishing by itself', () => {
  const enterRight = (game: GameState, indexes: number[]) =>
    indexes.reduce((next, i) => enterAt(next, i, solution[i]), game)
  const almost = enterRight(start, [0, 1, 2, 3])
  const takenOver = enterRight(almost, [4])

  it('takes over once every empty cell has one possible digit', () => {
    expect(almost.status).toBe('playing')
    expect(takenOver.status).toBe('finishing')
    expect(takenOver.cells.filter((cell) => cell === EMPTY)).toHaveLength(5)
  })

  it('waits for mistakes to be cleared, by erase, undo or the right digit', () => {
    const wrong = enterAt(enterRight(enterAt(almost, 9, 5), [4]), 9, 6)
    expect(wrong.status).toBe('playing')
    expect(erase(wrong).status).toBe('finishing')
    expect(enterAt(wrong, 9, 4).status).toBe('finishing')
    const hintedAfter = revealHint(enterAt(almost, 9, 6), () => 0)
    expect(hintedAfter.status).toBe('playing')
    expect(undo(hintedAfter).status).toBe('finishing')
  })

  it('takes over after a hint too', () => {
    expect(revealHint(almost, () => 0).status).toBe('finishing')
  })

  it('refuses every action of the player', () => {
    for (const act of [undo, erase, revealHint, tick]) {
      expect(act(takenOver)).toBe(takenOver)
    }
    expect(select(takenOver, 9)).toBe(takenOver)
    expect(moveSelection(takenOver, 0, 1)).toBe(takenOver)
    expect(enterDigit({ ...takenOver, selectedIndex: 9 }, 4).cells).toBe(
      takenOver.cells,
    )
  })

  it('fills the board cell by cell to a win', () => {
    let game = takenOver
    for (let left = 5; left > 0; left--) {
      expect(game.status).toBe('finishing')
      game = finishNextCell(game)
    }
    expect(game.status).toBe('won')
    expect(game.cells).toEqual(solution)
    expect(finishNextCell(game)).toBe(game)
    expect(finishNextCell(start)).toBe(start)
  })

  it('takes over again when a game left half filled is resumed', () => {
    const saved = { ...finishNextCell(takenOver), status: 'playing' as const }
    expect(withResolvedStatus(saved).status).toBe('finishing')
    expect(withResolvedStatus(start)).toBe(start)
  })
})

describe('clock and keyboard', () => {
  it('stops the clock when the game ends', () => {
    expect(tick(start).elapsedSeconds).toBe(1)
    const won = enterAt(withGaps(1), 0, 1)
    expect(tick(won)).toBe(won)
  })

  it('moves the selection and stops at the edges', () => {
    const centre = moveSelection(start, 0, 1)
    expect(centre.selectedIndex).toBe(40)
    expect(moveSelection(centre, -1, 0).selectedIndex).toBe(31)
    const corner = select(start, 0)
    expect(moveSelection(corner, -1, 0).selectedIndex).toBe(0)
  })

  it('maps keys to actions', () => {
    const press = (key: string, extra = {}) =>
      actionForKey({
        key,
        code: '',
        ctrlKey: false,
        metaKey: false,
        altKey: false,
        shiftKey: false,
        repeat: false,
        ...extra,
      })
    const game = select(start, 0)
    expect(press('1')?.(game).cells[0]).toBe(1)
    expect(press('1', { repeat: true })).toBeNull()
    expect(press('1', { ctrlKey: true })).toBeNull()
    expect(press('Backspace')).toBe(erase)
    expect(press('я', { code: 'KeyZ', ctrlKey: true })).toBe(undo)
    expect(press('a')).toBeNull()
  })
})
