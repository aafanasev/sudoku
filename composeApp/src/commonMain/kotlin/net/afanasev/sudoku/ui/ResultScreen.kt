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
import net.afanasev.sudoku.ui.theme.SudokuTheme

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
            text = if (hasWon) "Solved" else "Out of mistakes",
            color = if (hasWon) colors.onSurface else colors.mistake,
            fontSize = 32.sp,
            fontWeight = FontWeight.Bold,
        )
        Spacer(Modifier.height(16.dp))

        if (hasWon) {
            Text(formatDuration(elapsedSeconds), color = colors.accent, fontSize = 48.sp, fontWeight = FontWeight.Light)
            if (isNewBestTime) {
                Spacer(Modifier.height(8.dp))
                Text("New best time", color = colors.revealed, fontSize = 15.sp)
            }
        } else {
            Text("You used all $MAX_MISTAKES mistakes", color = colors.muted, fontSize = 15.sp)
        }

        Spacer(Modifier.height(48.dp))
        Button(
            onClick = onNewGame,
            modifier = Modifier.fillMaxWidth().height(52.dp),
            shape = RoundedCornerShape(14.dp),
            colors = ButtonDefaults.buttonColors(containerColor = colors.accent, contentColor = colors.onAccent),
        ) {
            Text("New Game", fontSize = 16.sp)
        }
        Spacer(Modifier.height(12.dp))
        OutlinedButton(
            onClick = onMainMenu,
            modifier = Modifier.fillMaxWidth().height(52.dp),
            shape = RoundedCornerShape(14.dp),
        ) {
            Text("Main Menu", fontSize = 16.sp, color = colors.onSurface)
        }
    }
}
