package net.afanasev.sudoku.engine

/**
 * A generated puzzle: the clues the player starts from and the single solution they lead to.
 *
 * The solution is kept so the game can validate entries and reveal hints without re-solving.
 */
class Puzzle(
    val givens: IntArray,
    val solution: IntArray,
    val difficulty: Difficulty,
) {
    val givenCount: Int get() = givens.count { it != EMPTY }

    fun isGiven(index: Int) = givens[index] != EMPTY
}
