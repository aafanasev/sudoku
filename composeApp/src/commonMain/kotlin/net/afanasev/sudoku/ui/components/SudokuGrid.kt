package net.afanasev.sudoku.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.aspectRatio
import net.afanasev.sudoku.engine.BOX_SIZE
import net.afanasev.sudoku.engine.EMPTY
import net.afanasev.sudoku.engine.SIZE
import net.afanasev.sudoku.engine.boxOf
import net.afanasev.sudoku.engine.colOf
import net.afanasev.sudoku.engine.rowOf
import net.afanasev.sudoku.game.GameState
import net.afanasev.sudoku.ui.theme.SudokuColors
import net.afanasev.sudoku.ui.theme.SudokuTheme

/**
 * The 9x9 board. Cells are real composables so selection and highlighting stay declarative; only the
 * separating lines are drawn, on top of the cells so box borders read as continuous.
 */
@Composable
fun SudokuGrid(
    game: GameState,
    onCellClick: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    val colors = SudokuTheme.colors
    BoxWithConstraints(
        modifier
            .aspectRatio(1f)
            .clip(RoundedCornerShape(GridCornerRadius))
            .background(colors.cell)
    ) {
        val digitSize = with(LocalDensity.current) { (maxWidth / SIZE * DigitScale).toSp() }
        Column(Modifier.fillMaxSize()) {
            for (row in 0 until SIZE) {
                Row(Modifier.weight(1f)) {
                    for (col in 0 until SIZE) {
                        val index = row * SIZE + col
                        CellView(
                            game = game,
                            index = index,
                            digitSize = digitSize,
                            colors = colors,
                            onClick = { onCellClick(index) },
                            modifier = Modifier.weight(1f).fillMaxHeight(),
                        )
                    }
                }
            }
        }
        GridLines(colors, GridCornerRadius, Modifier.matchParentSize())
    }
}

@Composable
private fun CellView(
    game: GameState,
    index: Int,
    digitSize: TextUnit,
    colors: SudokuColors,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val interactionSource = remember { MutableInteractionSource() }
    Box(
        modifier
            .background(cellBackground(game, index, colors))
            .selectable(
                selected = game.selectedIndex == index,
                interactionSource = interactionSource,
                indication = null,
                onClick = onClick,
            ),
        contentAlignment = Alignment.Center,
    ) {
        val digit = game.cells[index]
        if (digit != EMPTY) {
            Text(
                text = digit.toString(),
                color = digitColor(game, index, colors),
                fontSize = digitSize,
            )
        }
    }
}

/** Selection wins over every other highlight, then mistakes, then the softer context highlights. */
private fun cellBackground(game: GameState, index: Int, colors: SudokuColors): Color {
    val selected = game.selectedIndex
    val digit = game.cells[index]
    return when {
        selected == index -> colors.cellSelected
        game.isMistake(index) -> colors.cellMistake
        selected != null && digit != EMPTY && digit == game.cells[selected] -> colors.cellSameDigit
        selected != null && sharesUnit(index, selected) -> colors.cellPeer
        else -> colors.cell
    }
}

private fun digitColor(game: GameState, index: Int, colors: SudokuColors): Color = when {
    game.puzzle.isGiven(index) -> colors.given
    game.isMistake(index) -> colors.mistake
    index in game.revealed -> colors.revealed
    else -> colors.entered
}

private fun sharesUnit(index: Int, other: Int) =
    rowOf(index) == rowOf(other) || colOf(index) == colOf(other) || boxOf(index) == boxOf(other)

@Composable
private fun GridLines(colors: SudokuColors, cornerRadius: Dp, modifier: Modifier = Modifier) {
    val density = LocalDensity.current
    val thin = with(density) { CellLineWidth.toPx() }
    val thick = with(density) { BoxLineWidth.toPx() }
    val radius = with(density) { cornerRadius.toPx() }
    Canvas(modifier) {
        val step = size.width / SIZE
        for (line in 1 until SIZE) {
            val isBoxEdge = line % BOX_SIZE == 0
            val width = if (isBoxEdge) thick else thin
            val color = if (isBoxEdge) colors.outlineStrong else colors.outline
            val position = line * step
            drawLine(color, Offset(position, 0f), Offset(position, size.height), width)
            drawLine(color, Offset(0f, position), Offset(size.width, position), width)
        }
        // The border is a rounded rectangle rather than four straight lines, so it follows the clip
        // instead of being sliced off at the corners.
        drawRoundRect(
            color = colors.outlineStrong,
            topLeft = Offset(thick / 2, thick / 2),
            size = Size(size.width - thick, size.height - thick),
            cornerRadius = CornerRadius(radius - thick / 2),
            style = Stroke(thick),
        )
    }
}

private val GridCornerRadius = 14.dp

/**
 * Cell separators are wide enough to read at a glance; box edges stay twice as heavy so the 3x3
 * structure still dominates.
 */
private val CellLineWidth = 1.5.dp
private val BoxLineWidth = 3.dp

/** Digit height as a fraction of the cell, sized so a filled board reads at a glance. */
private const val DigitScale = 0.78f
