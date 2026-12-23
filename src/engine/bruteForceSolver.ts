import {
  ALL_CANDIDATES,
  boxOf,
  CELL_COUNT,
  colOf,
  countBits,
  digitToBit,
  EMPTY,
  lowestDigit,
  rowOf,
  SIZE,
} from './grid'
import { Random, shuffled } from './random'

/**
 * Backtracking search, used to build a random complete grid and to prove that a
 * puzzle has exactly one solution.
 *
 * Cells with the fewest candidates are filled first, which keeps the search
 * shallow enough to check uniqueness once per removed clue.
 */
const search = (grid: readonly number[], limit: number, random?: Random) => {
  const values = [...grid]
  const rows = new Array<number>(SIZE).fill(0)
  const cols = new Array<number>(SIZE).fill(0)
  const boxes = new Array<number>(SIZE).fill(0)
  let solutionCount = 0
  let firstSolution: number[] | null = null

  // Flips the digit's bit, so the same call occupies and releases a cell.
  const toggle = (index: number, digit: number) => {
    const bit = digitToBit(digit)
    rows[rowOf(index)] ^= bit
    cols[colOf(index)] ^= bit
    boxes[boxOf(index)] ^= bit
  }

  values.forEach((digit, index) => {
    if (digit !== EMPTY) toggle(index, digit)
  })

  /** Returns true once `limit` solutions are found, unwinding the whole search. */
  const step = (): boolean => {
    let target = -1
    let candidates = 0
    let fewest = SIZE + 1
    for (let index = 0; index < CELL_COUNT && fewest > 1; index++) {
      if (values[index] !== EMPTY) continue
      const used = rows[rowOf(index)] | cols[colOf(index)] | boxes[boxOf(index)]
      const mask = ALL_CANDIDATES & ~used
      const count = countBits(mask)
      if (count < fewest) {
        target = index
        candidates = mask
        fewest = count
      }
    }

    if (target === -1) {
      solutionCount++
      firstSolution ??= [...values]
      return solutionCount >= limit
    }

    const digits: number[] = []
    for (let rest = candidates; rest !== 0; rest &= rest - 1) {
      digits.push(lowestDigit(rest))
    }
    for (const digit of random ? shuffled(digits, random) : digits) {
      values[target] = digit
      toggle(target, digit)
      if (step()) return true
      toggle(target, digit)
      values[target] = EMPTY
    }
    return false
  }

  step()
  return { solutionCount, firstSolution: firstSolution as number[] | null }
}

/** Number of distinct solutions, counting no further than `limit`. */
export const countSolutions = (grid: readonly number[], limit = 2) =>
  search(grid, limit).solutionCount

export const hasUniqueSolution = (grid: readonly number[]) =>
  countSolutions(grid) === 1

/** A complete, valid grid built from scratch. */
export const randomCompleteGrid = (random: Random): number[] => {
  const empty = new Array<number>(CELL_COUNT).fill(EMPTY)
  const { firstSolution } = search(empty, 1, random)
  if (!firstSolution) throw new Error('A complete Sudoku grid always exists')
  return firstSolution
}
