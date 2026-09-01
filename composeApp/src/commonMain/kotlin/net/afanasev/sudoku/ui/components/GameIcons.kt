package net.afanasev.sudoku.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.unit.dp

/**
 * The four icons the game needs, drawn directly.
 *
 * Material's core icon set has no eraser or undo glyph, and pulling in the extended set for two
 * shapes would cost far more than drawing them.
 */
private val DefaultIconSize = 20.dp

private val DrawScope.strokeWidth: Float get() = size.minDimension * 0.10f

@Composable
fun BackIcon(tint: Color, modifier: Modifier = Modifier) {
    Canvas(modifier.size(DefaultIconSize)) {
        val chevron = Path().apply {
            moveTo(size.width * 0.62f, size.height * 0.18f)
            lineTo(size.width * 0.34f, size.height * 0.50f)
            lineTo(size.width * 0.62f, size.height * 0.82f)
        }
        drawPath(
            path = chevron,
            color = tint,
            style = Stroke(strokeWidth, cap = StrokeCap.Round, join = StrokeJoin.Round),
        )
    }
}

@Composable
fun UndoIcon(tint: Color, modifier: Modifier = Modifier) {
    Canvas(modifier.size(DefaultIconSize)) {
        drawArc(
            color = tint,
            startAngle = 180f,
            sweepAngle = 180f,
            useCenter = false,
            topLeft = Offset(size.width * 0.20f, size.height * 0.28f),
            size = Size(size.width * 0.60f, size.height * 0.60f),
            style = Stroke(strokeWidth, cap = StrokeCap.Round),
        )
        // Arrowhead closing the arc at its left end.
        val tipX = size.width * 0.20f
        val tipY = size.height * 0.58f
        val head = Path().apply {
            moveTo(tipX - size.width * 0.11f, tipY - size.height * 0.03f)
            lineTo(tipX + size.width * 0.11f, tipY - size.height * 0.03f)
            lineTo(tipX, tipY + size.height * 0.17f)
            close()
        }
        drawPath(head, tint)
    }
}

@Composable
fun EraseIcon(tint: Color, modifier: Modifier = Modifier) {
    Canvas(modifier.size(DefaultIconSize)) {
        rotate(degrees = -40f, pivot = Offset(size.width * 0.5f, size.height * 0.48f)) {
            drawRoundRect(
                color = tint,
                topLeft = Offset(size.width * 0.20f, size.height * 0.34f),
                size = Size(size.width * 0.60f, size.height * 0.30f),
                cornerRadius = CornerRadius(size.width * 0.07f),
                style = Stroke(strokeWidth),
            )
        }
        drawLine(
            color = tint,
            start = Offset(size.width * 0.14f, size.height * 0.90f),
            end = Offset(size.width * 0.86f, size.height * 0.90f),
            strokeWidth = strokeWidth,
            cap = StrokeCap.Round,
        )
    }
}

@Composable
fun HintIcon(tint: Color, modifier: Modifier = Modifier) {
    Canvas(modifier.size(DefaultIconSize)) {
        drawCircle(
            color = tint,
            radius = size.minDimension * 0.24f,
            center = Offset(size.width * 0.5f, size.height * 0.36f),
            style = Stroke(strokeWidth),
        )
        drawLine(
            color = tint,
            start = Offset(size.width * 0.38f, size.height * 0.72f),
            end = Offset(size.width * 0.62f, size.height * 0.72f),
            strokeWidth = strokeWidth,
            cap = StrokeCap.Round,
        )
        drawLine(
            color = tint,
            start = Offset(size.width * 0.43f, size.height * 0.87f),
            end = Offset(size.width * 0.57f, size.height * 0.87f),
            strokeWidth = strokeWidth,
            cap = StrokeCap.Round,
        )
    }
}
