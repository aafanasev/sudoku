package net.afanasev.sudoku

import androidx.compose.animation.AnimatedContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.viewmodel.compose.viewModel
import net.afanasev.sudoku.analytics.createAnalytics
import net.afanasev.sudoku.data.GameStorage
import net.afanasev.sudoku.data.createSettings
import net.afanasev.sudoku.game.GameStatus
import net.afanasev.sudoku.game.GameViewModel
import net.afanasev.sudoku.ui.GameScreen
import net.afanasev.sudoku.ui.MainMenuScreen
import net.afanasev.sudoku.ui.ResultScreen
import net.afanasev.sudoku.ui.fadeThrough
import net.afanasev.sudoku.ui.lateralSlide
import net.afanasev.sudoku.ui.theme.SudokuTheme

/** The two destinations of the game; too few to justify a navigation library. */
private sealed interface Screen {
    data object Menu : Screen
    data object Game : Screen
}

@Composable
fun App() {
    SudokuTheme {
        val storage = remember { GameStorage(createSettings()) }
        val analytics = remember { createAnalytics() }
        val viewModel: GameViewModel = viewModel { GameViewModel(storage, analytics) }
        var screen by remember { mutableStateOf<Screen>(Screen.Menu) }

        // The window paints edge to edge; content stays clear of the status and gesture bars.
        Box(
            Modifier
                .fillMaxSize()
                .background(SudokuTheme.colors.background)
                .safeDrawingPadding()
        ) {
            AnimatedContent(
                targetState = screen,
                transitionSpec = { lateralSlide(isForward = targetState == Screen.Game) },
            ) { destination ->
                when (destination) {
                    Screen.Menu -> MainMenuScreen(
                        // Re-read on every entry so a finished game is reflected immediately.
                        stats = remember { storage.loadStats() },
                        hasSavedGame = remember { storage.hasSavedGame },
                        // Pre-selects the level the player last played in the picker.
                        difficulty = viewModel.difficulty.collectAsState().value,
                        // The game is prepared here rather than on arrival, so the route never composes
                        // against the previous round's state and flashes its ResultScreen.
                        onContinue = {
                            viewModel.resumeSavedGame()
                            screen = Screen.Game
                        },
                        onNewGame = { difficulty ->
                            viewModel.startNewGame(difficulty)
                            screen = Screen.Game
                        },
                    )

                    Screen.Game -> GameRoute(
                        viewModel = viewModel,
                        storage = storage,
                        onExit = { screen = Screen.Menu },
                    )
                }
            }
        }
    }
}

@Composable
private fun GameRoute(
    viewModel: GameViewModel,
    storage: GameStorage,
    onExit: () -> Unit,
) {
    val state by viewModel.state.collectAsState()

    // Stops the clock and flushes progress whenever the game leaves the screen or the app is backgrounded.
    LifecycleResumeEffect(Unit) {
        viewModel.onEnterForeground()
        onPauseOrDispose { viewModel.onEnterBackground() }
    }

    // Animating on the finished game itself, rather than on a flag, keeps the outgoing ResultScreen
    // showing the round it belongs to while the next game is already loading behind it.
    val finishedGame = state.game?.takeIf { it.status != GameStatus.PLAYING }
    AnimatedContent(
        targetState = finishedGame,
        transitionSpec = { fadeThrough() },
    ) { game ->
        if (game != null) {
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
                onCellSelect = viewModel::onCellSelected,
                onDigitClick = viewModel::onDigitEntered,
                onUndo = viewModel::onUndo,
                onErase = viewModel::onErase,
                onHint = viewModel::onHintRequested,
                onExit = onExit,
            )
        }
    }
}
