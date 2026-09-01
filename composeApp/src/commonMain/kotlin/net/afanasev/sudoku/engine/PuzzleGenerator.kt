package net.afanasev.sudoku.engine

import kotlin.random.Random

/**
 * Generates puzzles on demand: build a complete grid, dig clues out of it while the solution stays
 * unique, then keep the result only if it demands the techniques the difficulty calls for.
 *
 * Generation is CPU-bound and should be run off the main thread.
 */
class PuzzleGenerator(private val random: Random = Random.Default) {

    fun generate(difficulty: Difficulty): Puzzle {
        var closestMatch: Puzzle? = null
        repeat(MAX_ATTEMPTS) {
            val solution = BruteForceSolver.randomCompleteGrid(random)
            val givens = removeClues(solution, difficulty.targetGivens)
            val hardest = LogicalSolver.hardestTechnique(givens)
            if (hardest != null) {
                val puzzle = Puzzle(givens, solution, difficulty)
                if (hardest.rank in difficulty.techniqueRanks) return puzzle
                if (closestMatch == null) closestMatch = puzzle
            }
        }
        // Every attempt missed the technique band; a solvable puzzle of roughly the right size still beats failing.
        return closestMatch ?: generate(Difficulty.EASY)
    }

    /** Removes clues in random order, keeping only removals that leave the solution unique. */
    private fun removeClues(solution: IntArray, targetGivens: Int): IntArray {
        val puzzle = solution.copyOf()
        var givens = CELL_COUNT
        for (index in (0 until CELL_COUNT).shuffled(random)) {
            if (givens <= targetGivens) break
            val clue = puzzle[index]
            puzzle[index] = EMPTY
            if (BruteForceSolver.hasUniqueSolution(puzzle)) givens-- else puzzle[index] = clue
        }
        return puzzle
    }

    private companion object {
        const val MAX_ATTEMPTS = 12
    }
}
