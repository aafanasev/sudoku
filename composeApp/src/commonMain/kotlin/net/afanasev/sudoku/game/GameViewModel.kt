package net.afanasev.sudoku.game

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import net.afanasev.sudoku.analytics.Analytics
import net.afanasev.sudoku.analytics.AnalyticsEvent
import net.afanasev.sudoku.data.GameStorage
import net.afanasev.sudoku.engine.Difficulty
import net.afanasev.sudoku.engine.PuzzleGenerator

data class GameScreenState(
    val game: GameState? = null,
    val isGenerating: Boolean = false,
)

/**
 * Owns the game in progress: generation, the running clock, and writing progress back to storage.
 * All rule decisions are delegated to [GameState].
 */
class GameViewModel(
    private val storage: GameStorage,
    private val analytics: Analytics,
) : ViewModel() {

    private val generator = PuzzleGenerator()

    private val _state = MutableStateFlow(GameScreenState())
    val state: StateFlow<GameScreenState> = _state.asStateFlow()

    private val _difficulty = MutableStateFlow(Difficulty.HARD)

    /**
     * The level new games are generated at. Remembered so that finishing a round and starting
     * another keeps the player on the level they chose, without asking again.
     */
    val difficulty: StateFlow<Difficulty> = _difficulty.asStateFlow()

    /**
     * The clock only advances while the game is on screen. Without this the Android process would
     * keep counting in the background, while a suspended iOS app would not — the same game would be
     * timed differently on the two platforms.
     */
    private var isInForeground = true

    init {
        viewModelScope.launch {
            while (isActive) {
                delay(TICK_MILLIS)
                if (isInForeground) {
                    _state.update { screen -> screen.copy(game = screen.game?.tick()) }
                }
            }
        }
    }

    fun onEnterForeground() {
        isInForeground = true
    }

    fun onEnterBackground() {
        isInForeground = false
        saveProgress()
    }

    fun startNewGame(difficulty: Difficulty = _difficulty.value) {
        _difficulty.value = difficulty
        _state.value = GameScreenState(isGenerating = true)
        viewModelScope.launch {
            val puzzle = withContext(Dispatchers.Default) { generator.generate(difficulty) }
            val game = GameState.from(puzzle)
            _state.value = GameScreenState(game = game)
            storage.saveGame(game.toSavedGame())
            analytics.log(AnalyticsEvent.GameStarted(difficulty))
        }
    }

    /** Restores the stored game, falling back to a fresh one if there is nothing to restore. */
    fun resumeSavedGame() {
        val saved = storage.loadSavedGame()
        if (saved == null) {
            startNewGame()
        } else {
            val game = saved.toGameState()
            // A resumed round also sets the level, so a rematch after it stays where the player was.
            _difficulty.value = game.puzzle.difficulty
            _state.value = GameScreenState(game = game)
            analytics.log(AnalyticsEvent.GameResumed(game.puzzle.difficulty))
        }
    }

    fun onCellSelected(index: Int) {
        mutate { it.select(index) }
    }

    fun onDigitEntered(digit: Int) {
        mutate { it.enterDigit(digit) }
    }

    fun onErase() {
        mutate { it.eraseSelected() }
    }

    fun onUndo() {
        mutate { it.undo() }
    }

    fun onHintRequested() {
        // A hint is refused once none are left, so only a state change counts as one being spent.
        val next = mutate { it.useHint() } ?: return
        analytics.log(AnalyticsEvent.HintUsed(next.hintsRemaining))
    }

    /** Flushes the current elapsed time, which the per-second tick deliberately does not persist. */
    fun saveProgress() {
        val game = _state.value.game ?: return
        if (game.status == GameStatus.PLAYING) storage.saveGame(game.toSavedGame())
    }

    /** Returns the new state, or null when the action was refused or changed nothing. */
    private fun mutate(transform: (GameState) -> GameState): GameState? {
        val current = _state.value.game ?: return null
        if (current.status != GameStatus.PLAYING) return null

        val next = transform(current)
        if (next == current) return null

        _state.update { it.copy(game = next) }
        persist(next)
        reportOutcome(next)
        return next
    }

    /**
     * Reports a finished game. This fires exactly once per round: [mutate] refuses to run at all
     * once the status has left PLAYING, so the winning move is the only one that can reach here.
     */
    private fun reportOutcome(game: GameState) {
        val event = when (game.status) {
            GameStatus.PLAYING -> return
            GameStatus.WON -> AnalyticsEvent.GameWon(
                difficulty = game.puzzle.difficulty,
                elapsedSeconds = game.elapsedSeconds,
                hintsUsed = game.hintsUsed,
                mistakes = game.mistakes,
            )

            GameStatus.LOST -> AnalyticsEvent.GameLost(
                difficulty = game.puzzle.difficulty,
                elapsedSeconds = game.elapsedSeconds,
                hintsUsed = game.hintsUsed,
            )
        }
        analytics.log(event)
    }

    private fun persist(game: GameState) {
        when (game.status) {
            GameStatus.PLAYING -> storage.saveGame(game.toSavedGame())
            GameStatus.WON -> {
                storage.recordWin(game.elapsedSeconds)
                storage.clearSavedGame()
            }
            GameStatus.LOST -> {
                storage.recordLoss()
                storage.clearSavedGame()
            }
        }
    }

    private companion object {
        const val TICK_MILLIS = 1000L
    }
}
