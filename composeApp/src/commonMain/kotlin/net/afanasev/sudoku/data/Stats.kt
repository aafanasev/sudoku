package net.afanasev.sudoku.data

import kotlinx.serialization.Serializable

/** Lifetime player record shown on the main menu. */
@Serializable
data class Stats(
    val gamesPlayed: Int = 0,
    val gamesWon: Int = 0,
    val bestTimeSeconds: Int? = null,
)
