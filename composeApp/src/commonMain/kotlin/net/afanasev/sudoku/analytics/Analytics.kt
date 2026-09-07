package net.afanasev.sudoku.analytics

import net.afanasev.sudoku.engine.Difficulty

/** Reports one event. A fun interface so a test or a preview can stand in with a lambda. */
fun interface Analytics {
    fun log(event: AnalyticsEvent)
}

/** Firebase Analytics on Android; a Swift-installed sink on iOS. */
expect fun createAnalytics(): Analytics

/**
 * Firebase treats text and numbers differently — only numeric parameters can be averaged or
 * bucketed in the console — so the distinction is carried in the type rather than rediscovered by
 * each platform's mapping.
 */
sealed interface AnalyticsValue {
    data class Text(val value: String) : AnalyticsValue
    data class Count(val value: Long) : AnalyticsValue
}

/**
 * Every event the app reports.
 *
 * Firebase keeps an event name forever once it has seen it, and a typo is indistinguishable from a
 * new event, so the names are a closed set declared here instead of strings written at call sites.
 */
sealed class AnalyticsEvent(
    val name: String,
    val parameters: Map<String, AnalyticsValue>,
) {

    // Difficulty is reported as its enum constant, not its player-facing name: the latter is
    // translated, and a report split across locales cannot be aggregated.

    data class GameStarted(val difficulty: Difficulty) : AnalyticsEvent(
        name = "game_started",
        parameters = mapOf(PARAM_DIFFICULTY to AnalyticsValue.Text(difficulty.name)),
    )

    /** Distinct from [GameStarted]: a resumed game reports a duration the player did not just spend. */
    data class GameResumed(val difficulty: Difficulty) : AnalyticsEvent(
        name = "game_resumed",
        parameters = mapOf(PARAM_DIFFICULTY to AnalyticsValue.Text(difficulty.name)),
    )

    data class GameWon(
        val difficulty: Difficulty,
        val elapsedSeconds: Int,
        val hintsUsed: Int,
        val mistakes: Int,
    ) : AnalyticsEvent(
        name = "game_won",
        parameters = mapOf(
            PARAM_DIFFICULTY to AnalyticsValue.Text(difficulty.name),
            PARAM_DURATION_SECONDS to AnalyticsValue.Count(elapsedSeconds.toLong()),
            PARAM_HINTS_USED to AnalyticsValue.Count(hintsUsed.toLong()),
            PARAM_MISTAKES to AnalyticsValue.Count(mistakes.toLong()),
        ),
    )

    data class GameLost(
        val difficulty: Difficulty,
        val elapsedSeconds: Int,
        val hintsUsed: Int,
    ) : AnalyticsEvent(
        name = "game_lost",
        parameters = mapOf(
            PARAM_DIFFICULTY to AnalyticsValue.Text(difficulty.name),
            PARAM_DURATION_SECONDS to AnalyticsValue.Count(elapsedSeconds.toLong()),
            PARAM_HINTS_USED to AnalyticsValue.Count(hintsUsed.toLong()),
        ),
    )

    data class HintUsed(val hintsRemaining: Int) : AnalyticsEvent(
        name = "hint_used",
        parameters = mapOf(PARAM_HINTS_REMAINING to AnalyticsValue.Count(hintsRemaining.toLong())),
    )
}

private const val PARAM_DIFFICULTY = "difficulty"
private const val PARAM_DURATION_SECONDS = "duration_seconds"
private const val PARAM_HINTS_USED = "hints_used"
private const val PARAM_HINTS_REMAINING = "hints_remaining"
private const val PARAM_MISTAKES = "mistakes"
