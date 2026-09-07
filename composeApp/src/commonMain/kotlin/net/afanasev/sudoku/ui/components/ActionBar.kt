package net.afanasev.sudoku.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.afanasev.sudoku.resources.Res
import net.afanasev.sudoku.resources.action_erase
import net.afanasev.sudoku.resources.action_hint
import net.afanasev.sudoku.resources.action_undo
import net.afanasev.sudoku.ui.theme.SudokuTheme
import org.jetbrains.compose.resources.stringResource

/** Undo, Erase and Hint, each an icon above its label. */
@Composable
fun ActionBar(
    canUndo: Boolean,
    canErase: Boolean,
    hintsRemaining: Int,
    canUseHint: Boolean,
    onUndo: () -> Unit,
    onErase: () -> Unit,
    onHint: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        ActionButton(
            label = stringResource(Res.string.action_undo),
            enabled = canUndo,
            onClick = onUndo,
            modifier = Modifier.weight(1f),
            icon = { tint -> UndoIcon(tint) },
        )
        ActionButton(
            label = stringResource(Res.string.action_erase),
            enabled = canErase,
            onClick = onErase,
            modifier = Modifier.weight(1f),
            icon = { tint -> EraseIcon(tint) },
        )
        ActionButton(
            label = stringResource(Res.string.action_hint, hintsRemaining),
            enabled = canUseHint,
            onClick = onHint,
            modifier = Modifier.weight(1f),
            icon = { tint -> HintIcon(tint) },
        )
    }
}

@Composable
private fun ActionButton(
    label: String,
    enabled: Boolean,
    onClick: () -> Unit,
    icon: @Composable (Color) -> Unit,
    modifier: Modifier = Modifier,
) {
    val colors = SudokuTheme.colors
    val tint = if (enabled) colors.onSurface else colors.muted
    Column(
        modifier
            .clip(RoundedCornerShape(14.dp))
            .background(colors.surface)
            .clickable(enabled = enabled, onClick = onClick)
            .padding(vertical = 12.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        icon(tint)
        Spacer(Modifier.height(6.dp))
        Text(text = label, color = tint, fontSize = 12.sp)
    }
}
