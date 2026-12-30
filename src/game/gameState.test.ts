import { describe, expect, it } from 'vitest'
import { CELLS, EMPTY } from '../engine/grid'
import {
  canErase,
  canFinish,
  canUndo,
  canUseHint,
  enterDigit,
  erase,
  finish,
  finishNextCell,
  GameState,
  hintsRemaining,
  isMistake,
  justCompleted,
  moveSelection,
  newGame,
  remaining,
  revealHint,
  select,
  startsCounting,
  tick,
  undo,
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

describe('opening a new game', () => {
  const selectedDigit = (givens: number[]) => {
    const game = newGame({ ...start.puzzle, givens })
    return game.cells[game.selectedIndex!]
  }
  const without = (...cells: number[]) =>
    solution.map((digit, i) => (cells.includes(i) ? EMPTY : digit))

  it('selects the first cell with the most common digit', () => {
    // The first row reads 1 to 9, so this leaves only 3 on the board nine times.
    const givens = without(0, 1, 3, 4, 5, 6, 7, 8)
    expect(selectedDigit(givens)).toBe(3)
    expect(newGame({ ...start.puzzle, givens }).selectedIndex).toBe(2)
  })

  it('picks the lowest digit when several are equally common', () => {
    expect(selectedDigit(solution)).toBe(1)
    expect(selectedDigit(without(0, 1))).toBe(3)
  })
})

describe('counting a game', () => {
  it('starts with the first change to the board, not with a selection', () => {
    const selected = select(start, 0)
    expect(startsCounting(start, selected)).toBe(false)
    expect(startsCounting(start, tick(start))).toBe(false)
    expect(startsCounting(selected, enterDigit(selected, 2))).toBe(true)
    expect(startsCounting(start, revealHint(start))).toBe(true)
  })

  it('happens once, even if the first move is undone', () => {
    const counted = { ...enterAt(start, 0, 1), isCounted: true }
    const undone = undo(counted)
    expect(startsCounting(counted, undone)).toBe(false)
    expect(startsCounting(undone, enterAt(undone, 0, 1))).toBe(false)
  })
})

describe('completing rows, columns and boxes', () => {
  it('reports the cells of each one that the move completes', () => {
    const before = withGaps(1)
    // Row 1, column 1 and the first box, with the shared cell in all three.
    expect(justCompleted(before, enterAt(before, 0, 1))).toHaveLength(27)
    const twoLeft = withGaps(2)
    // Only column 1: the row and the box still miss a digit.
    expect(justCompleted(twoLeft, enterAt(twoLeft, 0, 1))).toEqual(
      CELLS.filter((index) => index % 9 === 0),
    )
  })

  it('ignores mistakes and moves elsewhere', () => {
    const before = withGaps(2)
    const wrong = enterAt(before, 0, 2)
    expect(justCompleted(before, wrong)).toEqual([])
    const after = enterAt(before, 0, 1)
    expect(justCompleted(after, select(after, 40))).toEqual([])
  })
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

describe('finishing', () => {
  const enterRight = (game: GameState, indexes: number[]) =>
    indexes.reduce((next, i) => enterAt(next, i, solution[i]), game)
  const almost = enterRight(start, [0, 1, 2, 3])
  const ready = enterRight(almost, [4])
  const finishing = finish(ready)

  it('is offered once every empty cell has one possible digit', () => {
    expect(canFinish(almost)).toBe(false)
    expect(finish(almost)).toBe(almost)
    expect(canFinish(ready)).toBe(true)
    expect(canFinish(enterRight(ready, [9]))).toBe(true)
    expect(ready.status).toBe('playing')
  })

  it('is not offered while a mistake is on the board', () => {
    const wrong = enterAt(ready, 9, 6)
    expect(canFinish(wrong)).toBe(false)
    expect(canFinish(erase(wrong))).toBe(true)
    expect(canFinish(undo(wrong))).toBe(true)
  })

  it('refuses every action of the player from then on', () => {
    expect(finishing.status).toBe('finishing')
    for (const act of [undo, erase, revealHint, tick, finish]) {
      expect(act(finishing)).toBe(finishing)
    }
    expect(select(finishing, 9)).toBe(finishing)
    expect(moveSelection(finishing, 0, 1)).toBe(finishing)
    const selected = { ...finishing, selectedIndex: 9 }
    expect(enterDigit(selected, 4)).toBe(selected)
  })

  it('fills the board cell by cell, then wins', () => {
    let game = finishing
    for (const filled of [1, 2, 3, 4, 5]) {
      game = finishNextCell(game)
      expect(game.autoFilled).toHaveLength(filled)
      expect(game.status).toBe('finishing')
    }
    expect(game.cells).toEqual(solution)
    const won = finishNextCell(game)
    expect(won.status).toBe('won')
    expect(finishNextCell(won)).toBe(won)
    expect(finishNextCell(ready)).toBe(ready)
  })
})

describe('clock and keyboard', () => {
  it('stops the clock when the game ends', () => {
    expect(tick(start).elapsedSeconds).toBe(1)
    const won = enterAt(withGaps(1), 0, 1)
    expect(tick(won)).toBe(won)
  })

  it('moves the selection and stops at the edges', () => {
    const centre = moveSelection({ ...start, selectedIndex: null }, 0, 1)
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
