package net.afanasev.sudoku.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.afanasev.sudoku.game.GameScreenState
import net.afanasev.sudoku.game.GameState
import net.afanasev.sudoku.game.MAX_MISTAKES
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.draw.clip
import net.afanasev.sudoku.resources.Res
import net.afanasev.sudoku.resources.game_generating
import net.afanasev.sudoku.resources.game_mistakes
import net.afanasev.sudoku.ui.components.ActionBar
import net.afanasev.sudoku.ui.components.BackIcon
import net.afanasev.sudoku.ui.components.NumberPad
import net.afanasev.sudoku.ui.components.SudokuGrid
import net.afanasev.sudoku.ui.theme.SudokuTheme
import org.jetbrains.compose.resources.stringResource

@Composable
fun GameScreen(
    state: GameScreenState,
    onCellSelect: (Int) -> Unit,
    onDigitClick: (Int) -> Unit,
    onUndo: () -> Unit,
    onErase: () -> Unit,
    onHint: () -> Unit,
    onExit: () -> Unit,
) {
    val colors = SudokuTheme.colors
    Box(
        Modifier
            .fillMaxSize()
            .background(colors.background)
            .padding(horizontal = 6.dp, vertical = 24.dp),
    ) {
        val game = state.game
        if (game == null) {
            GeneratingIndicator(Modifier.align(Alignment.Center))
        } else {
            // Everything stacks from the top: the keypad sits directly under the board rather than
            // at the foot of the screen, so board and keys stay in reach of one hand.
            Column(
                Modifier.fillMaxSize(),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                GameHeader(game, onExit)
                SudokuGrid(game = game, onCellSelect = onCellSelect)
                Column {
                    ActionBar(
                        canUndo = game.canUndo,
                        canErase = game.canErase,
                        hintsRemaining = game.hintsRemaining,
                        canUseHint = game.canUseHint,
                        onUndo = onUndo,
                        onErase = onErase,
                        onHint = onHint,
                    )
                    Spacer(Modifier.height(12.dp))
                    NumberPad(game = game, onDigitClick = onDigitClick)
                }
            }
        }
    }
}

@Composable
private fun GameHeader(game: GameState, onExit: () -> Unit) {
    val colors = SudokuTheme.colors
    // The screen inset is kept narrow so the board and keypad can run nearly edge to edge; the
    // header alone is pulled back in, since text hard against the bezel reads as a mistake.
    Column(Modifier.padding(horizontal = 10.dp)) {
        Row(
            Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                Modifier
                    .clip(CircleShape)
                    .clickable(onClick = onExit)
                    .padding(6.dp)
            ) {
                BackIcon(colors.accent)
            }
            Text(
                text = game.puzzle.difficulty.label(),
                color = colors.onSurface,
                fontSize = 15.sp,
                fontWeight = FontWeight.Medium,
            )
        }
        Spacer(Modifier.height(10.dp))
        Row(
            Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(
                text = stringResource(Res.string.game_mistakes, game.mistakes, MAX_MISTAKES),
                color = if (game.mistakes > 0) colors.mistake else colors.muted,
                fontSize = 14.sp,
            )
            Text(
                text = formatDuration(game.elapsedSeconds),
                color = colors.muted,
                fontSize = 14.sp,
            )
        }
    }
}

@Composable
private fun GeneratingIndicator(modifier: Modifier = Modifier) {
    val colors = SudokuTheme.colors
    Column(modifier, horizontalAlignment = Alignment.CenterHorizontally) {
        CircularProgressIndicator(color = colors.accent)
        Spacer(Modifier.height(16.dp))
        Text(stringResource(Res.string.game_generating), color = colors.muted, fontSize = 14.sp)
    }
}
