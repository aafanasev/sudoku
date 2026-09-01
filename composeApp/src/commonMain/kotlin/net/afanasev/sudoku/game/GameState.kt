package net.afanasev.sudoku.game

import net.afanasev.sudoku.engine.CELL_COUNT
import net.afanasev.sudoku.engine.EMPTY
import net.afanasev.sudoku.engine.Puzzle
import net.afanasev.sudoku.engine.SIZE
import kotlin.random.Random

const val MAX_MISTAKES = 3
const val MAX_HINTS = 3

enum class GameStatus { PLAYING, WON, LOST }

/** A single edit, kept so it can be undone. Hint reveals are deliberately not recorded. */
data class Move(val index: Int, val previousValue: Int)

/**
 * The complete state of one game. Every player action is a pure transition to a new state, so the
 * rules live here rather than in the ViewModel or the UI.
 */
data class GameState(
    val puzzle: Puzzle,
    val cells: List<Int>,
    val revealed: Set<Int> = emptySet(),
    val selectedIndex: Int? = null,
    val mistakes: Int = 0,
    val hintsUsed: Int = 0,
    val elapsedSeconds: Int = 0,
    val status: GameStatus = GameStatus.PLAYING,
    val history: List<Move> = emptyList(),
) {

    val hintsRemaining: Int get() = MAX_HINTS - hintsUsed

    val canUndo: Boolean get() = history.isNotEmpty()

    val canUseHint: Boolean get() = hintsRemaining > 0 && hintableCells().isNotEmpty()

    val canErase: Boolean
        get() = selectedIndex?.let { !isLocked(it) && cells[it] != EMPTY } == true

    /** Givens and hint-revealed cells are fixed; only the player's own entries can be changed. */
    fun isLocked(index: Int) = puzzle.isGiven(index) || index in revealed

    fun isMistake(index: Int) = cells[index] != EMPTY && cells[index] != puzzle.solution[index]

    /** How many of a digit are still missing from the board, used to retire keypad digits. */
    fun remaining(digit: Int): Int = SIZE - cells.count { it == digit }

    fun select(index: Int): GameState = copy(selectedIndex = index)

    /**
     * Places a digit in the selected cell. Tapping the digit already there clears the cell, which
     * gives the player an erase without a dedicated button.
     */
    fun enterDigit(digit: Int): GameState {
        val index = selectedIndex ?: return this
        if (status != GameStatus.PLAYING || isLocked(index)) return this

        val previous = cells[index]
        val next = if (previous == digit) EMPTY else digit
        if (next == previous) return this

        val isNewMistake = next != EMPTY && next != puzzle.solution[index]
        return copy(
            cells = cells.replacing(index, next),
            mistakes = if (isNewMistake) mistakes + 1 else mistakes,
            history = history + Move(index, previous),
        ).withResolvedStatus()
    }

    /** Clears the selected cell. Mistakes already counted are not refunded. */
    fun eraseSelected(): GameState {
        val index = selectedIndex ?: return this
        if (status != GameStatus.PLAYING || isLocked(index) || cells[index] == EMPTY) return this
        return copy(
            cells = cells.replacing(index, EMPTY),
            history = history + Move(index, cells[index]),
        )
    }

    fun undo(): GameState {
        if (status != GameStatus.PLAYING) return this
        val last = history.lastOrNull() ?: return this
        return copy(
            cells = cells.replacing(last.index, last.previousValue),
            selectedIndex = last.index,
            history = history.dropLast(1),
        )
    }

    /**
     * Reveals one correct digit. Cells holding a wrong entry are eligible too, so a hint is never
     * wasted on a board that is full but incorrect.
     */
    fun useHint(random: Random = Random.Default): GameState {
        if (status != GameStatus.PLAYING || hintsRemaining <= 0) return this
        val target = hintableCells().randomOrNull(random) ?: return this
        return copy(
            cells = cells.replacing(target, puzzle.solution[target]),
            revealed = revealed + target,
            hintsUsed = hintsUsed + 1,
            selectedIndex = target,
        ).withResolvedStatus()
    }

    fun tick(): GameState =
        if (status == GameStatus.PLAYING) copy(elapsedSeconds = elapsedSeconds + 1) else this

    private fun hintableCells(): List<Int> =
        (0 until CELL_COUNT).filter { !isLocked(it) && cells[it] != puzzle.solution[it] }

    private fun withResolvedStatus(): GameState = when {
        mistakes >= MAX_MISTAKES -> copy(status = GameStatus.LOST)
        cells.indices.all { cells[it] == puzzle.solution[it] } -> copy(status = GameStatus.WON)
        else -> this
    }

    companion object {
        fun from(puzzle: Puzzle): GameState = GameState(puzzle = puzzle, cells = puzzle.givens.toList())
    }
}

private fun List<Int>.replacing(index: Int, value: Int): List<Int> =
    toMutableList().also { it[index] = value }
