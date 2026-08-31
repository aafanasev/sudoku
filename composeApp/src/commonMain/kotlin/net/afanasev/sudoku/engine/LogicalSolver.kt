package net.afanasev.sudoku.engine

/** Solving techniques a human would use, ordered by how demanding they are. */
enum class Technique(val rank: Int) {
    NAKED_SINGLE(1),
    HIDDEN_SINGLE(2),
    LOCKED_CANDIDATES(3),
    NAKED_PAIR(4),
    HIDDEN_PAIR(5),
    NAKED_TRIPLE(6),
    X_WING(7),
}

private val LINE_UNITS: Array<IntArray> = ROW_UNITS + COL_UNITS

/**
 * Rates a puzzle by solving it the way a player would, and reporting the hardest technique that was
 * unavoidable along the way.
 *
 * Clue count alone is a poor difficulty signal — a 26-clue puzzle can fall to plain singles while a
 * 32-clue one needs an X-Wing — so the generator rates candidates with this rather than counting givens.
 */
object LogicalSolver {

    /** The hardest technique needed to finish, or null when these techniques are not enough. */
    fun hardestTechnique(puzzle: IntArray): Technique? {
        val board = Board(puzzle)
        var hardest: Technique? = null
        while (!board.isSolved) {
            val applied = TECHNIQUES.firstOrNull { (_, apply) -> apply(board) } ?: return null
            if (applied.first.rank > (hardest?.rank ?: 0)) hardest = applied.first
        }
        return hardest
    }

    fun isSolvableWithLogic(puzzle: IntArray): Boolean = hardestTechnique(puzzle) != null

    private val TECHNIQUES: List<Pair<Technique, (Board) -> Boolean>> = listOf(
        Technique.NAKED_SINGLE to ::applyNakedSingle,
        Technique.HIDDEN_SINGLE to ::applyHiddenSingle,
        Technique.LOCKED_CANDIDATES to ::applyLockedCandidates,
        Technique.NAKED_PAIR to ::applyNakedPair,
        Technique.HIDDEN_PAIR to ::applyHiddenPair,
        Technique.NAKED_TRIPLE to ::applyNakedTriple,
        Technique.X_WING to ::applyXWing,
    )

    /** A cell whose candidate set has collapsed to a single digit. */
    private fun applyNakedSingle(board: Board): Boolean {
        for (index in 0 until CELL_COUNT) {
            if (board.values[index] != EMPTY) continue
            val candidates = board.candidates[index]
            if (candidates.countOneBits() == 1) {
                board.place(index, candidates.countTrailingZeroBits())
                return true
            }
        }
        return false
    }

    /** A digit that fits in only one cell of a unit, even if that cell has other candidates. */
    private fun applyHiddenSingle(board: Board): Boolean {
        for (unit in ALL_UNITS) {
            for (digit in 1..SIZE) {
                val hosts = board.cellsWithCandidate(unit, digit)
                if (hosts.size == 1) {
                    board.place(hosts.single(), digit)
                    return true
                }
            }
        }
        return false
    }

    /**
     * Pointing: a digit confined to one row/column inside a box can be removed from the rest of that line.
     * Claiming: a digit confined to one box inside a line can be removed from the rest of that box.
     */
    private fun applyLockedCandidates(board: Board): Boolean {
        for (box in 0 until SIZE) {
            for (digit in 1..SIZE) {
                val hosts = board.cellsWithCandidate(BOX_UNITS[box], digit)
                if (hosts.isEmpty()) continue
                val sharedRow = hosts.map(::rowOf).distinct().singleOrNull()
                if (sharedRow != null && board.eliminateFrom(ROW_UNITS[sharedRow], digit) { boxOf(it) != box }) return true
                val sharedCol = hosts.map(::colOf).distinct().singleOrNull()
                if (sharedCol != null && board.eliminateFrom(COL_UNITS[sharedCol], digit) { boxOf(it) != box }) return true
            }
        }
        for (line in LINE_UNITS) {
            for (digit in 1..SIZE) {
                val hosts = board.cellsWithCandidate(line, digit)
                if (hosts.isEmpty()) continue
                val sharedBox = hosts.map(::boxOf).distinct().singleOrNull() ?: continue
                if (board.eliminateFrom(BOX_UNITS[sharedBox], digit) { it !in hosts }) return true
            }
        }
        return false
    }

    /** Two cells in a unit sharing the same two candidates claim both digits for themselves. */
    private fun applyNakedPair(board: Board): Boolean {
        for (unit in ALL_UNITS) {
            val pairs = unit.filter { board.candidates[it].countOneBits() == 2 }
            for (first in pairs.indices) {
                for (second in first + 1 until pairs.size) {
                    val mask = board.candidates[pairs[first]]
                    if (mask != board.candidates[pairs[second]]) continue
                    val owners = setOf(pairs[first], pairs[second])
                    if (board.eliminateMaskFrom(unit, mask) { it !in owners }) return true
                }
            }
        }
        return false
    }

    /** Two digits that fit in only the same two cells of a unit push every other candidate out of them. */
    private fun applyHiddenPair(board: Board): Boolean {
        for (unit in ALL_UNITS) {
            for (first in 1..SIZE) {
                val firstHosts = board.cellsWithCandidate(unit, first)
                if (firstHosts.size != 2) continue
                for (second in first + 1..SIZE) {
                    if (board.cellsWithCandidate(unit, second) != firstHosts) continue
                    val mask = digitToBit(first) or digitToBit(second)
                    var changed = false
                    for (cell in firstHosts) {
                        if (board.candidates[cell] != mask) {
                            board.restrictTo(cell, mask)
                            changed = true
                        }
                    }
                    if (changed) return true
                }
            }
        }
        return false
    }

    /** Three cells in a unit whose candidates together span exactly three digits. */
    private fun applyNakedTriple(board: Board): Boolean {
        for (unit in ALL_UNITS) {
            val candidateCells = unit.filter { board.candidates[it].countOneBits() in 2..3 }
            for (first in candidateCells.indices) {
                for (second in first + 1 until candidateCells.size) {
                    for (third in second + 1 until candidateCells.size) {
                        val owners = listOf(candidateCells[first], candidateCells[second], candidateCells[third])
                        val mask = owners.fold(0) { acc, cell -> acc or board.candidates[cell] }
                        if (mask.countOneBits() != 3) continue
                        if (board.eliminateMaskFrom(unit, mask) { it !in owners }) return true
                    }
                }
            }
        }
        return false
    }

    /**
     * A digit restricted to the same two columns in two different rows (or the transpose) cannot appear
     * in those columns anywhere else.
     */
    private fun applyXWing(board: Board): Boolean {
        for (digit in 1..SIZE) {
            if (findXWing(board, digit, ROW_UNITS, ::colOf, COL_UNITS)) return true
            if (findXWing(board, digit, COL_UNITS, ::rowOf, ROW_UNITS)) return true
        }
        return false
    }

    private fun findXWing(
        board: Board,
        digit: Int,
        lines: Array<IntArray>,
        crossIndexOf: (Int) -> Int,
        crossLines: Array<IntArray>,
    ): Boolean {
        for (first in lines.indices) {
            val firstHosts = board.cellsWithCandidate(lines[first], digit)
            if (firstHosts.size != 2) continue
            for (second in first + 1 until lines.size) {
                val secondHosts = board.cellsWithCandidate(lines[second], digit)
                if (secondHosts.size != 2) continue
                if (firstHosts.map(crossIndexOf) != secondHosts.map(crossIndexOf)) continue
                val corners = firstHosts + secondHosts
                var changed = false
                for (crossIndex in firstHosts.map(crossIndexOf)) {
                    if (board.eliminateFrom(crossLines[crossIndex], digit) { it !in corners }) changed = true
                }
                if (changed) return true
            }
        }
        return false
    }

    /** Puzzle values plus the candidate mask of every empty cell, kept in sync as digits are placed. */
    private class Board(puzzle: IntArray) {

        val values = puzzle.copyOf()
        val candidates = IntArray(CELL_COUNT)

        init {
            for (index in 0 until CELL_COUNT) {
                if (values[index] != EMPTY) continue
                var mask = ALL_CANDIDATES
                for (peer in PEERS[index]) {
                    if (values[peer] != EMPTY) mask = mask and digitToBit(values[peer]).inv()
                }
                candidates[index] = mask
            }
        }

        val isSolved: Boolean get() = values.none { it == EMPTY }

        fun place(index: Int, digit: Int) {
            values[index] = digit
            candidates[index] = 0
            val bit = digitToBit(digit)
            for (peer in PEERS[index]) candidates[peer] = candidates[peer] and bit.inv()
        }

        fun cellsWithCandidate(unit: IntArray, digit: Int): List<Int> {
            val bit = digitToBit(digit)
            return unit.filter { candidates[it] and bit != 0 }
        }

        fun eliminateFrom(unit: IntArray, digit: Int, isTarget: (Int) -> Boolean): Boolean =
            eliminateMaskFrom(unit, digitToBit(digit), isTarget)

        fun eliminateMaskFrom(unit: IntArray, mask: Int, isTarget: (Int) -> Boolean): Boolean {
            var changed = false
            for (cell in unit) {
                if (!isTarget(cell)) continue
                val remaining = candidates[cell] and mask.inv()
                if (remaining != candidates[cell]) {
                    candidates[cell] = remaining
                    changed = true
                }
            }
            return changed
        }

        fun restrictTo(index: Int, mask: Int) {
            candidates[index] = candidates[index] and mask
        }
    }
}
