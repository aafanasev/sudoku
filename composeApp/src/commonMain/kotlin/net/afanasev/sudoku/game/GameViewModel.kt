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
class GameViewModel(private val storage: GameStorage) : ViewModel() {

    private val generator = PuzzleGenerator()

    private val _state = MutableStateFlow(GameScreenState())
    val state: StateFlow<GameScreenState> = _state.asStateFlow()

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

    fun startNewGame(difficulty: Difficulty = Difficulty.HARD) {
        _state.value = GameScreenState(isGenerating = true)
        viewModelScope.launch {
            val puzzle = withContext(Dispatchers.Default) { generator.generate(difficulty) }
            val game = GameState.from(puzzle)
            _state.value = GameScreenState(game = game)
            storage.saveGame(game.toSavedGame())
        }
    }

    /** Restores the stored game, falling back to a fresh one if there is nothing to restore. */
    fun resumeSavedGame(difficulty: Difficulty = Difficulty.HARD) {
        val saved = storage.loadSavedGame()
        if (saved == null) {
            startNewGame(difficulty)
        } else {
            _state.value = GameScreenState(game = saved.toGameState())
        }
    }

    fun onCellSelected(index: Int) = mutate { it.select(index) }

    fun onDigitEntered(digit: Int) = mutate { it.enterDigit(digit) }

    fun onErase() = mutate { it.eraseSelected() }

    fun onUndo() = mutate { it.undo() }

    fun onHintRequested() = mutate { it.useHint() }

    /** Flushes the current elapsed time, which the per-second tick deliberately does not persist. */
    fun saveProgress() {
        val game = _state.value.game ?: return
        if (game.status == GameStatus.PLAYING) storage.saveGame(game.toSavedGame())
    }

    private fun mutate(transform: (GameState) -> GameState) {
        val current = _state.value.game ?: return
        if (current.status != GameStatus.PLAYING) return

        val next = transform(current)
        if (next == current) return

        _state.update { it.copy(game = next) }
        persist(next)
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
