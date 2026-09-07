package net.afanasev.sudoku.ui.theme

import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color

/**
 * Every colour the game draws, named by role rather than by hue.
 *
 * Screens only ever read these tokens, so the whole look can be retuned by editing the two palettes
 * below — nothing else in the codebase mentions a literal colour.
 */
@Immutable
data class SudokuColors(
    val background: Color,
    val surface: Color,
    val onSurface: Color,
    val muted: Color,
    val accent: Color,
    val onAccent: Color,
    val outline: Color,
    val outlineStrong: Color,
    val cell: Color,
    val cellPeer: Color,
    val cellSameDigit: Color,
    val cellSelected: Color,
    val cellMistake: Color,
    val given: Color,
    val entered: Color,
    val revealed: Color,
    val mistake: Color,
)

val LightSudokuColors = SudokuColors(
    background = Color(0xFFF4F6F9),
    surface = Color(0xFFFFFFFF),
    onSurface = Color(0xFF1B1D21),
    muted = Color(0xFF878E99),
    accent = Color(0xFF3D6DF0),
    onAccent = Color(0xFFFFFFFF),
    outline = Color(0xFFDCE0E6),
    outlineStrong = Color(0xFF2E3238),
    cell = Color(0xFFFFFFFF),
    cellPeer = Color(0xFFEDF1F8),
    cellSameDigit = Color(0xFFDBE5FB),
    cellSelected = Color(0xFFC3D6FA),
    cellMistake = Color(0xFFFBE3E3),
    given = Color(0xFF1B1D21),
    entered = Color(0xFF3D6DF0),
    revealed = Color(0xFF129C75),
    mistake = Color(0xFFD6453D),
)

val DarkSudokuColors = SudokuColors(
    background = Color(0xFF0F1114),
    surface = Color(0xFF171A1F),
    onSurface = Color(0xFFE7E9EC),
    muted = Color(0xFF7B828C),
    accent = Color(0xFF6E97F5),
    onAccent = Color(0xFF0F1114),
    outline = Color(0xFF323841),
    outlineStrong = Color(0xFF525963),
    cell = Color(0xFF171A1F),
    cellPeer = Color(0xFF2B323C),
    cellSameDigit = Color(0xFF32496B),
    cellSelected = Color(0xFF41618C),
    cellMistake = Color(0xFF3B2022),
    given = Color(0xFFE7E9EC),
    entered = Color(0xFF6E97F5),
    revealed = Color(0xFF33C79B),
    mistake = Color(0xFFEE645C),
)
