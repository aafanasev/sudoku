package net.afanasev.sudoku.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.drag
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.PointerInputScope
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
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
    onCellSelect: (Int) -> Unit,
    modifier: Modifier = Modifier,
) {
    val colors = SudokuTheme.colors
    BoxWithConstraints(
        modifier
            .aspectRatio(1f)
            .clip(RoundedCornerShape(GridCornerRadius))
            .background(colors.cell)
            .pointerInput(Unit) { selectCellUnderPointer(onCellSelect) }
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
                            onSelect = { onCellSelect(index) },
                            modifier = Modifier.weight(1f).fillMaxHeight(),
                        )
                    }
                }
            }
        }
        GridLines(colors, GridCornerRadius, Modifier.matchParentSize())
    }
}

/**
 * A single cell. Touch is handled by the board rather than here, so the cell only declares what it
 * is worth to a screen reader.
 */
@Composable
private fun CellView(
    game: GameState,
    index: Int,
    digitSize: TextUnit,
    colors: SudokuColors,
    onSelect: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Box(
        modifier
            .background(cellBackground(game, index, colors))
            .semantics {
                role = Role.Button
                selected = game.selectedIndex == index
                onClick { onSelect(); true }
            },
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

/**
 * Selection follows the finger: pressing selects the cell under it, and dragging carries the
 * selection across the board without lifting. The whole board handles this instead of each cell,
 * because a cell that claimed its own taps would swallow the drag at the first boundary it crossed.
 */
private suspend fun PointerInputScope.selectCellUnderPointer(onCellSelect: (Int) -> Unit) {
    awaitEachGesture {
        val down = awaitFirstDown()
        var selected = cellIndexAt(down.position)
        selected?.let(onCellSelect)
        drag(down.id) { change ->
            val index = cellIndexAt(change.position)
            if (index != null && index != selected) {
                selected = index
                onCellSelect(index)
            }
            change.consume()
        }
    }
}

/** The cell containing [position], or null when the finger has strayed off the board. */
private fun PointerInputScope.cellIndexAt(position: Offset): Int? {
    val col = (position.x * SIZE / size.width).toInt()
    val row = (position.y * SIZE / size.height).toInt()
    if (row !in 0 until SIZE || col !in 0 until SIZE) return null
    return row * SIZE + col
}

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

/** Cell separators are wide enough to read at a glance; box edges stay heavier still. */
private val CellLineWidth = 1.5.dp
private val BoxLineWidth = 2.dp

/** Digit height as a fraction of the cell, sized so a filled board reads at a glance. */
private const val DigitScale = 0.78f
