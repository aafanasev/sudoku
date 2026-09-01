package net.afanasev.sudoku.data

import com.russhwolf.settings.Settings
import kotlinx.serialization.json.Json

/**
 * Reads and writes the two things that outlive a single game: the player's record, and the
 * game in progress.
 */
class GameStorage(private val settings: Settings) {

    private val json = Json { ignoreUnknownKeys = true }

    val hasSavedGame: Boolean get() = loadSavedGame() != null

    fun loadStats(): Stats {
        val stored = settings.getStringOrNull(KEY_STATS) ?: return Stats()
        return runCatching { json.decodeFromString<Stats>(stored) }.getOrDefault(Stats())
    }

    fun recordWin(elapsedSeconds: Int) {
        val stats = loadStats()
        val best = stats.bestTimeSeconds
        saveStats(
            stats.copy(
                gamesPlayed = stats.gamesPlayed + 1,
                gamesWon = stats.gamesWon + 1,
                bestTimeSeconds = if (best == null || elapsedSeconds < best) elapsedSeconds else best,
            )
        )
    }

    fun recordLoss() {
        val stats = loadStats()
        saveStats(stats.copy(gamesPlayed = stats.gamesPlayed + 1))
    }

    fun loadSavedGame(): SavedGame? {
        val stored = settings.getStringOrNull(KEY_SAVED_GAME) ?: return null
        return runCatching { json.decodeFromString<SavedGame>(stored) }.getOrNull()
    }

    fun saveGame(game: SavedGame) {
        settings.putString(KEY_SAVED_GAME, json.encodeToString(game))
    }

    fun clearSavedGame() {
        settings.remove(KEY_SAVED_GAME)
    }

    private fun saveStats(stats: Stats) {
        settings.putString(KEY_STATS, json.encodeToString(stats))
    }

    private companion object {
        const val KEY_STATS = "stats"
        const val KEY_SAVED_GAME = "saved_game"
    }
}
