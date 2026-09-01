package net.afanasev.sudoku

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.viewmodel.compose.viewModel
import net.afanasev.sudoku.data.GameStorage
import net.afanasev.sudoku.data.createSettings
import net.afanasev.sudoku.game.GameStatus
import net.afanasev.sudoku.game.GameViewModel
import net.afanasev.sudoku.ui.GameScreen
import net.afanasev.sudoku.ui.MainMenuScreen
import net.afanasev.sudoku.ui.ResultScreen
import net.afanasev.sudoku.ui.theme.SudokuTheme

/** The three destinations of the game; too few to justify a navigation library. */
private sealed interface Screen {
    data object Menu : Screen
    data class Game(val resumeSaved: Boolean) : Screen
}

@Composable
fun App() {
    SudokuTheme {
        val storage = remember { GameStorage(createSettings()) }
        var screen by remember { mutableStateOf<Screen>(Screen.Menu) }

        // The window paints edge to edge; content stays clear of the status and gesture bars.
        Box(
            Modifier
                .fillMaxSize()
                .background(SudokuTheme.colors.background)
                .safeDrawingPadding()
        ) {
            when (val current = screen) {
                Screen.Menu -> MainMenuScreen(
                    // Re-read on every entry so a finished game is reflected immediately.
                    stats = remember { storage.loadStats() },
                    hasSavedGame = remember { storage.hasSavedGame },
                    onContinue = { screen = Screen.Game(resumeSaved = true) },
                    onNewGame = { screen = Screen.Game(resumeSaved = false) },
                )

                is Screen.Game -> GameRoute(
                    storage = storage,
                    resumeSaved = current.resumeSaved,
                    onExit = { screen = Screen.Menu },
                )
            }
        }
    }
}

@Composable
private fun GameRoute(
    storage: GameStorage,
    resumeSaved: Boolean,
    onExit: () -> Unit,
) {
    val viewModel: GameViewModel = viewModel { GameViewModel(storage) }
    val state by viewModel.state.collectAsState()

    // The ViewModel outlives this route, so the effect has to tell the two re-entries apart: an
    // Android configuration change replays it mid-game and must keep the puzzle, while returning
    // here after a win or loss must start fresh rather than fall straight back to ResultScreen.
    LaunchedEffect(Unit) {
        val current = viewModel.state.value
        val needsGame = current.game?.status != GameStatus.PLAYING
        if (needsGame && !current.isGenerating) {
            if (resumeSaved) viewModel.resumeSavedGame() else viewModel.startNewGame()
        }
    }

    // Stops the clock and flushes progress whenever the game leaves the screen or the app is backgrounded.
    LifecycleResumeEffect(Unit) {
        viewModel.onEnterForeground()
        onPauseOrDispose { viewModel.onEnterBackground() }
    }

    val game = state.game
    if (game != null && game.status != GameStatus.PLAYING) {
        ResultScreen(
            status = game.status,
            elapsedSeconds = game.elapsedSeconds,
            isNewBestTime = game.status == GameStatus.WON &&
                storage.loadStats().bestTimeSeconds == game.elapsedSeconds,
            onNewGame = { viewModel.startNewGame() },
            onMainMenu = onExit,
        )
    } else {
        GameScreen(
            state = state,
            onCellClick = viewModel::onCellSelected,
            onDigitClick = viewModel::onDigitEntered,
            onUndo = viewModel::onUndo,
            onErase = viewModel::onErase,
            onHint = viewModel::onHintRequested,
            onExit = onExit,
        )
    }
}
