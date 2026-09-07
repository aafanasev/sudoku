package net.afanasev.sudoku.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.afanasev.sudoku.game.GameStatus
import net.afanasev.sudoku.game.MAX_MISTAKES
import net.afanasev.sudoku.resources.Res
import net.afanasev.sudoku.resources.menu_new_game
import net.afanasev.sudoku.resources.result_main_menu
import net.afanasev.sudoku.resources.result_mistakes_used
import net.afanasev.sudoku.resources.result_new_best_time
import net.afanasev.sudoku.resources.result_out_of_mistakes
import net.afanasev.sudoku.resources.result_solved
import net.afanasev.sudoku.ui.theme.SudokuTheme
import org.jetbrains.compose.resources.pluralStringResource
import org.jetbrains.compose.resources.stringResource

@Composable
fun ResultScreen(
    status: GameStatus,
    elapsedSeconds: Int,
    isNewBestTime: Boolean,
    onNewGame: () -> Unit,
    onMainMenu: () -> Unit,
) {
    val colors = SudokuTheme.colors
    val hasWon = status == GameStatus.WON
    Column(
        Modifier
            .fillMaxSize()
            .background(colors.background)
            .padding(horizontal = 28.dp, vertical = 32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Text(
            text = stringResource(if (hasWon) Res.string.result_solved else Res.string.result_out_of_mistakes),
            color = if (hasWon) colors.onSurface else colors.mistake,
            fontSize = 32.sp,
            fontWeight = FontWeight.Bold,
        )
        Spacer(Modifier.height(16.dp))

        if (hasWon) {
            Text(formatDuration(elapsedSeconds), color = colors.accent, fontSize = 48.sp, fontWeight = FontWeight.Light)
            if (isNewBestTime) {
                Spacer(Modifier.height(8.dp))
                Text(stringResource(Res.string.result_new_best_time), color = colors.revealed, fontSize = 15.sp)
            }
        } else {
            Text(
                text = pluralStringResource(Res.plurals.result_mistakes_used, MAX_MISTAKES, MAX_MISTAKES),
                color = colors.muted,
                fontSize = 15.sp,
            )
        }

        Spacer(Modifier.height(48.dp))
        Button(
            onClick = onNewGame,
            modifier = Modifier.fillMaxWidth().height(52.dp),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(containerColor = colors.accent, contentColor = colors.onAccent),
        ) {
            Text(stringResource(Res.string.menu_new_game), fontSize = 16.sp)
        }
        Spacer(Modifier.height(12.dp))
        OutlinedButton(
            onClick = onMainMenu,
            modifier = Modifier.fillMaxWidth().height(52.dp),
            shape = RoundedCornerShape(14.dp),
        ) {
            Text(stringResource(Res.string.result_main_menu), fontSize = 16.sp, color = colors.onSurface)
        }
    }
}
