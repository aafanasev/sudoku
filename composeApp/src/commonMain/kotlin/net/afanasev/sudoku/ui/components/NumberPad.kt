package net.afanasev.sudoku.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.afanasev.sudoku.engine.SIZE
import net.afanasev.sudoku.game.GameState
import net.afanasev.sudoku.ui.theme.SudokuTheme

/**
 * The digit keys, each showing how many of that digit are still missing from the board. A digit that
 * has been placed nine times is dimmed and inert.
 */
@Composable
fun NumberPad(
    game: GameState,
    onDigitClick: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    val colors = SudokuTheme.colors
    Row(
        modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        for (digit in 1..SIZE) {
            val remaining = game.remaining(digit)
            val isExhausted = remaining <= 0
            Box(
                Modifier
                    .weight(1f)
                    .aspectRatio(KeyAspectRatio)
                    .clip(RoundedCornerShape(12.dp))
                    .background(colors.surface)
                    .clickable(enabled = !isExhausted) { onDigitClick(digit) },
                contentAlignment = Alignment.Center,
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    // Line heights are pinned rather than left to the default leading, which at this
                    // type size would push the count past the bottom of the key.
                    Text(
                        text = digit.toString(),
                        color = if (isExhausted) colors.muted else colors.accent,
                        fontSize = 39.sp,
                        lineHeight = 44.sp,
                        fontWeight = FontWeight.Medium,
                    )
                    Text(
                        text = if (isExhausted) "" else remaining.toString(),
                        color = colors.muted,
                        fontSize = 14.sp,
                        lineHeight = 17.sp,
                    )
                }
            }
        }
    }
}

/** Key width to height. Wider keys would not leave room for both the digit and its count. */
private const val KeyAspectRatio = 0.605f
