package net.afanasev.sudoku.data

import kotlinx.serialization.Serializable
import net.afanasev.sudoku.Secret
import net.afanasev.sudoku.engine.Difficulty

/**
 * A game in progress, stored so the menu can offer Continue after the app is closed.
 *
 * The solution is masked in `toString()` so it cannot reach a crash report or a log line and hand
 * a player the answer. It is still serialized in full — persisting it is the point of saving.
 */
@Serializable
data class SavedGame(
    val givens: List<Int>,
    @Secret val solution: List<Int>,
    val cells: List<Int>,
    val revealed: Set<Int>,
    val mistakes: Int,
    val hintsUsed: Int,
    val elapsedSeconds: Int,
    val difficulty: Difficulty,
)
