package net.afanasev.sudoku.engine

import kotlin.random.Random

/**
 * Backtracking solver used for two jobs the generator depends on: building a random complete grid,
 * and proving that a dug-out puzzle still has exactly one solution.
 *
 * Cells are chosen by fewest remaining candidates first, which keeps the search shallow enough that
 * uniqueness checks stay cheap even when run once per removed clue.
 */
object BruteForceSolver {

    /** Number of distinct solutions, counting no further than [limit] so uniqueness checks stop at 2. */
    fun countSolutions(grid: IntArray, limit: Int = 2): Int {
        val search = Search(grid, Random.Default, shuffled = false)
        return search.run(limit)
    }

    fun hasUniqueSolution(grid: IntArray): Boolean = countSolutions(grid, limit = 2) == 1

    /** A complete, valid grid built from scratch. */
    fun randomCompleteGrid(random: Random): IntArray {
        val search = Search(IntArray(CELL_COUNT), random, shuffled = true)
        search.run(limit = 1)
        return search.firstSolution ?: error("A complete Sudoku grid always exists")
    }

    private class Search(grid: IntArray, private val random: Random, private val shuffled: Boolean) {

        private val values = grid.copyOf()
        private val rowMasks = IntArray(SIZE)
        private val colMasks = IntArray(SIZE)
        private val boxMasks = IntArray(SIZE)

        private var solutionCount = 0
        var firstSolution: IntArray? = null
            private set

        init {
            for (index in 0 until CELL_COUNT) {
                val digit = values[index]
                if (digit != EMPTY) occupy(index, digit)
            }
        }

        fun run(limit: Int): Int {
            search(limit)
            return solutionCount
        }

        /** Returns true once [limit] solutions have been found, unwinding the whole search. */
        private fun search(limit: Int): Boolean {
            val target = mostConstrainedCell() ?: return recordSolution(limit)
            if (target.candidates == 0) return false

            for (digit in digitsOf(target.candidates)) {
                values[target.index] = digit
                occupy(target.index, digit)
                if (search(limit)) return true
                release(target.index, digit)
                values[target.index] = EMPTY
            }
            return false
        }

        private fun recordSolution(limit: Int): Boolean {
            solutionCount++
            if (firstSolution == null) firstSolution = values.copyOf()
            return solutionCount >= limit
        }

        /** The empty cell with the fewest candidates, or null when the grid is full. */
        private fun mostConstrainedCell(): Cell? {
            var best: Cell? = null
            for (index in 0 until CELL_COUNT) {
                if (values[index] != EMPTY) continue
                val candidates = candidatesAt(index)
                val count = candidates.countOneBits()
                if (best == null || count < best.count) {
                    best = Cell(index, candidates, count)
                    if (count <= 1) break
                }
            }
            return best
        }

        private fun candidatesAt(index: Int): Int {
            val used = rowMasks[rowOf(index)] or colMasks[colOf(index)] or boxMasks[boxOf(index)]
            return ALL_CANDIDATES and used.inv()
        }

        private fun digitsOf(candidates: Int): List<Int> {
            val digits = mutableListOf<Int>()
            var remaining = candidates
            while (remaining != 0) {
                val lowestBit = remaining and -remaining
                digits += lowestBit.countTrailingZeroBits()
                remaining = remaining xor lowestBit
            }
            return if (shuffled) digits.shuffled(random) else digits
        }

        private fun occupy(index: Int, digit: Int) = updateMasks(index, digit, occupied = true)

        private fun release(index: Int, digit: Int) = updateMasks(index, digit, occupied = false)

        private fun updateMasks(index: Int, digit: Int, occupied: Boolean) {
            val bit = digitToBit(digit)
            val row = rowOf(index)
            val col = colOf(index)
            val box = boxOf(index)
            if (occupied) {
                rowMasks[row] = rowMasks[row] or bit
                colMasks[col] = colMasks[col] or bit
                boxMasks[box] = boxMasks[box] or bit
            } else {
                rowMasks[row] = rowMasks[row] and bit.inv()
                colMasks[col] = colMasks[col] and bit.inv()
                boxMasks[box] = boxMasks[box] and bit.inv()
            }
        }

        private class Cell(val index: Int, val candidates: Int, val count: Int)
    }
}
