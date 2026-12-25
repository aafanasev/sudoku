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
  moveSelection,
  newGame,
  remaining,
  revealHint,
  select,
  tick,
  undo,
} from './gameState'
import { actionForKey } from './keyboard'

const solution = CELLS.map((index) => {
  const row = Math.floor(index / 9)
  return ((row * 3 + Math.floor(row / 3) + (index % 9)) % 9) + 1
})

// The first five cells are empty: they need 1, 2, 3, 4 and 5.
const start = newGame({
  givens: solution.map((digit, index) => (index < 5 ? EMPTY : digit)),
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
    const almost = [0, 1, 2, 3].reduce(
      (game, index) => enterAt(game, index, solution[index]),
      start,
    )
    expect(almost.status).toBe('playing')
    expect(enterAt(almost, 4, 5).status).toBe('won')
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
    const onGiven = select(start, 10)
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
  // Every row, column and box of the four corner cells has two gaps or more.
  const withSquareOfGaps = (extra: number[] = []) => {
    const gaps = [0, 1, 9, 10, ...extra]
    return newGame({
      ...start.puzzle,
      givens: solution.map((digit, i) => (gaps.includes(i) ? EMPTY : digit)),
    })
  }

  it('is offered only when every digit left is the last gap somewhere', () => {
    expect(canFinish(withGaps(9))).toBe(true)
    // Two empty rows leave two gaps in every column.
    expect(canFinish(withGaps(18))).toBe(false)
    expect(canFinish(withSquareOfGaps())).toBe(false)
    expect(canFinish(withSquareOfGaps([80]))).toBe(false)
    // One digit makes its neighbours last gaps, and they open up the fourth.
    const opened = enterAt(withSquareOfGaps(), 0, solution[0])
    expect(canFinish(opened)).toBe(true)
  })

  it('is not offered while a mistake is on the board', () => {
    const wrong = enterAt(start, 0, 2)
    expect(canFinish(wrong)).toBe(false)
    expect(finish(wrong)).toBe(wrong)
    expect(canFinish(erase(wrong))).toBe(true)
  })

  it('fills the board cell by cell to a win, with the clock stopped', () => {
    let game = finish(start)
    expect(game.status).toBe('finishing')
    expect(tick(game)).toBe(game)
    expect(enterAt(game, 0, 1)).toBe(game)
    for (let left = 5; left > 0; left--) {
      expect(game.status).toBe('finishing')
      game = finishNextCell(game)
    }
    expect(game.status).toBe('won')
    expect(game.cells).toEqual(solution)
    expect(finishNextCell(game)).toBe(game)
  })

  it('leaves a game alone until the player asks', () => {
    expect(finishNextCell(start)).toBe(start)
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
