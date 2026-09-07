package net.afanasev.sudoku.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.BottomSheetDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import net.afanasev.sudoku.engine.Difficulty
import net.afanasev.sudoku.resources.Res
import net.afanasev.sudoku.resources.difficulty_givens
import net.afanasev.sudoku.resources.difficulty_sheet_title
import net.afanasev.sudoku.ui.label
import net.afanasev.sudoku.ui.theme.SudokuTheme
import org.jetbrains.compose.resources.pluralStringResource
import org.jetbrains.compose.resources.stringResource

/**
 * Lets the player pick the level a new game is generated at.
 *
 * The rows are driven by [Difficulty.entries], so a level added to the engine shows up here without
 * a second list to keep in step.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DifficultySheet(
    selected: Difficulty,
    onSelect: (Difficulty) -> Unit,
    onDismiss: () -> Unit,
) {
    val colors = SudokuTheme.colors
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        containerColor = colors.surface,
        dragHandle = { BottomSheetDefaults.DragHandle(color = colors.muted) },
    ) {
        Column(
            Modifier
                .fillMaxWidth()
                // The sheet is its own window on Android, so it insets itself rather than
                // inheriting the padding the app applies around the rest of the content.
                .windowInsetsPadding(WindowInsets.navigationBars)
                .padding(horizontal = 20.dp)
                .padding(bottom = 24.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Text(
                text = stringResource(Res.string.difficulty_sheet_title),
                color = colors.onSurface,
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth().padding(bottom = 6.dp),
            )
            Difficulty.entries.forEach { difficulty ->
                DifficultyRow(
                    difficulty = difficulty,
                    isSelected = difficulty == selected,
                    onClick = { onSelect(difficulty) },
                )
            }
        }
    }
}

@Composable
private fun DifficultyRow(difficulty: Difficulty, isSelected: Boolean, onClick: () -> Unit) {
    val colors = SudokuTheme.colors
    Row(
        Modifier
            .fillMaxWidth()
            .height(60.dp)
            .clip(RoundedCornerShape(14.dp))
            .background(if (isSelected) colors.cellSameDigit else colors.background)
            .clickable(onClick = onClick)
            .padding(horizontal = 18.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = difficulty.label(),
            color = colors.onSurface,
            fontSize = 16.sp,
            fontWeight = if (isSelected) FontWeight.SemiBold else FontWeight.Medium,
        )
        Text(
            text = pluralStringResource(Res.plurals.difficulty_givens, difficulty.targetGivens, difficulty.targetGivens),
            color = colors.muted,
            fontSize = 14.sp,
        )
    }
}
