import { describe, expect, it } from 'vitest'
import {
  countSolutions,
  hasUniqueSolution,
  randomCompleteGrid,
} from './bruteForceSolver'
import { DIFFICULTIES, LEVELS } from './difficulty'
import { ALL_UNITS, CELL_COUNT, DIGITS, EMPTY } from './grid'
import { hardestTechnique, Technique } from './logicalSolver'
import { generatePuzzle } from './puzzleGenerator'

/** A repeatable random sequence (mulberry32). */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const parse = (grid: string) => [...grid].map(Number)

const isComplete = (grid: number[]) =>
  ALL_UNITS.every(
    (unit) =>
      unit
        .map((cell) => grid[cell])
        .sort()
        .join() === DIGITS.join(),
  )

describe('brute force solver', () => {
  it('builds complete valid grids', () => {
    for (let seed = 0; seed < 20; seed++) {
      expect(isComplete(randomCompleteGrid(seeded(seed)))).toBe(true)
    }
  })

  it('tells one solution from several and from none', () => {
    const solution = randomCompleteGrid(seeded(1))
    expect(hasUniqueSolution(solution)).toBe(true)
    expect(countSolutions(new Array(CELL_COUNT).fill(EMPTY))).toBe(2)
    // Row 1 needs a 9 in its last cell, and column 9 already has one.
    const impossible = new Array(CELL_COUNT).fill(EMPTY)
    DIGITS.slice(0, 8).forEach((digit, col) => (impossible[col] = digit))
    impossible[44] = 9
    expect(countSolutions(impossible)).toBe(0)
  })
})

describe('logical solver', () => {
  it('rates a puzzle by the hardest technique it needs', () => {
    expect(
      hardestTechnique(
        parse(
          '530070000600195000098000060800060003400803001700020006060000280000419005000080079',
        ),
      ),
    ).toBeLessThanOrEqual(Technique.HiddenSingle)
  })

  it('gives up on a puzzle beyond its techniques', () => {
    expect(
      hardestTechnique(
        parse(
          '800000000003600000070090200050007000000045700000100030001000068008500010090000400',
        ),
      ),
    ).toBeNull()
  })
})

describe('puzzle generator', () => {
  it.each(DIFFICULTIES)(
    'makes sound %s puzzles',
    { timeout: 30000 },
    (difficulty) => {
      const level = LEVELS[difficulty]
      let inBand = 0
      for (let seed = 0; seed < 10; seed++) {
        const puzzle = generatePuzzle(difficulty, seeded(seed))
        expect(isComplete(puzzle.solution)).toBe(true)
        expect(hasUniqueSolution(puzzle.givens)).toBe(true)
        puzzle.givens.forEach((digit, index) => {
          if (digit !== EMPTY) expect(digit).toBe(puzzle.solution[index])
        })
        const clues = puzzle.givens.filter((digit) => digit !== EMPTY).length
        expect(clues).toBeGreaterThanOrEqual(level.targetGivens)
        const hardest = hardestTechnique(puzzle.givens)
        expect(hardest).not.toBeNull()
        if (
          hardest! >= level.easiestTechnique &&
          hardest! <= level.hardestTechnique
        ) {
          inBand++
        }
      }
      expect(inBand).toBeGreaterThanOrEqual(8)
    },
  )
})
