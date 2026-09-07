package net.afanasev.sudoku.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.afanasev.sudoku.data.Stats
import net.afanasev.sudoku.engine.Difficulty
import net.afanasev.sudoku.resources.Res
import net.afanasev.sudoku.resources.app_name
import net.afanasev.sudoku.resources.menu_continue
import net.afanasev.sudoku.resources.menu_new_game
import net.afanasev.sudoku.resources.menu_start
import net.afanasev.sudoku.resources.stats_best_time
import net.afanasev.sudoku.resources.stats_games_played
import net.afanasev.sudoku.resources.stats_games_won
import net.afanasev.sudoku.ui.components.DifficultySheet
import net.afanasev.sudoku.ui.theme.SudokuTheme
import org.jetbrains.compose.resources.stringResource

@Composable
fun MainMenuScreen(
    stats: Stats,
    hasSavedGame: Boolean,
    difficulty: Difficulty,
    onContinue: () -> Unit,
    onNewGame: (Difficulty) -> Unit,
) {
    val colors = SudokuTheme.colors
    var isPickingDifficulty by remember { mutableStateOf(false) }

    Column(
        Modifier
            .fillMaxSize()
            .background(colors.background)
            .padding(horizontal = 28.dp, vertical = 32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Text(stringResource(Res.string.app_name), color = colors.onSurface, fontSize = 42.sp, fontWeight = FontWeight.Bold)

        Spacer(Modifier.height(44.dp))
        StatsCard(stats)
        Spacer(Modifier.height(44.dp))

        if (hasSavedGame) {
            Button(
                onClick = onContinue,
                modifier = Modifier.fillMaxWidth().height(52.dp),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(containerColor = colors.accent, contentColor = colors.onAccent),
            ) {
                Text(stringResource(Res.string.menu_continue), fontSize = 16.sp)
            }
            Spacer(Modifier.height(12.dp))
            OutlinedButton(
                onClick = { isPickingDifficulty = true },
                modifier = Modifier.fillMaxWidth().height(52.dp),
                shape = RoundedCornerShape(14.dp),
            ) {
                Text(stringResource(Res.string.menu_new_game), fontSize = 16.sp, color = colors.onSurface)
            }
        } else {
            Button(
                onClick = { isPickingDifficulty = true },
                modifier = Modifier.fillMaxWidth().height(52.dp),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(containerColor = colors.accent, contentColor = colors.onAccent),
            ) {
                Text(stringResource(Res.string.menu_start), fontSize = 16.sp)
            }
        }
    }

    if (isPickingDifficulty) {
        DifficultySheet(
            selected = difficulty,
            onSelect = { chosen ->
                isPickingDifficulty = false
                onNewGame(chosen)
            },
            onDismiss = { isPickingDifficulty = false },
        )
    }
}

@Composable
private fun StatsCard(stats: Stats) {
    val colors = SudokuTheme.colors
    Column(
        Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(colors.surface)
            .padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        StatRow(stringResource(Res.string.stats_best_time), stats.bestTimeSeconds?.let(::formatDuration) ?: NoValue)
        StatRow(stringResource(Res.string.stats_games_played), stats.gamesPlayed.toString())
        StatRow(stringResource(Res.string.stats_games_won), stats.gamesWon.toString())
    }
}

@Composable
private fun StatRow(label: String, value: String) {
    val colors = SudokuTheme.colors
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(label, color = colors.muted, fontSize = 15.sp)
        Text(value, color = colors.onSurface, fontSize = 15.sp, fontWeight = FontWeight.Medium)
    }
}

/** Stands in for a statistic the player has not set yet; typography, not language. */
private const val NoValue = "--"
