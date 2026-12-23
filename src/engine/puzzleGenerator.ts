import { hasUniqueSolution, randomCompleteGrid } from './bruteForceSolver'
import { Difficulty, LEVELS } from './difficulty'
import { CELL_COUNT, CELLS, EMPTY } from './grid'
import { hardestTechnique as ratePuzzle } from './logicalSolver'
import { Random, shuffled } from './random'

/** The clues the player starts from and the single solution they lead to. */
export type Puzzle = {
  givens: number[]
  solution: number[]
  difficulty: Difficulty
}

/** Only about 1 in 35 attempts makes an expert puzzle. Each takes a few ms. */
const MAX_ATTEMPTS = 100

/** Removes clues in random order while the solution stays unique. */
const removeClues = (
  solution: number[],
  targetGivens: number,
  random: Random,
) => {
  const puzzle = [...solution]
  let givens = CELL_COUNT
  for (const index of shuffled(CELLS, random)) {
    if (givens <= targetGivens) break
    puzzle[index] = EMPTY
    if (hasUniqueSolution(puzzle)) givens--
    else puzzle[index] = solution[index]
  }
  return puzzle
}

/**
 * Builds a complete grid, digs clues out of it, and keeps the result only if it
 * demands the techniques the difficulty calls for.
 */
export const generatePuzzle = (
  difficulty: Difficulty,
  random: Random = Math.random,
): Puzzle => {
  const { targetGivens, easiestTechnique, hardestTechnique } =
    LEVELS[difficulty]
  let closest: Puzzle | null = null
  let closestDistance = Infinity
  // Past the last attempt, the puzzle nearest to the level will do.
  for (let attempt = 1; attempt <= MAX_ATTEMPTS || !closest; attempt++) {
    const solution = randomCompleteGrid(random)
    const givens = removeClues(solution, targetGivens, random)
    const rating = ratePuzzle(givens)
    if (rating === null) continue
    const distance = Math.max(
      easiestTechnique - rating,
      rating - hardestTechnique,
      0,
    )
    if (distance < closestDistance) {
      closest = { givens, solution, difficulty }
      closestDistance = distance
    }
    if (distance === 0) break
  }
  return closest!
}
