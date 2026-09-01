package net.afanasev.sudoku.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf

val LocalSudokuColors = staticCompositionLocalOf { LightSudokuColors }

/** Access point for the palette: `SudokuTheme.colors.accent`. */
object SudokuTheme {
    val colors: SudokuColors
        @Composable @ReadOnlyComposable get() = LocalSudokuColors.current
}

@Composable
fun SudokuTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    val colors = if (darkTheme) DarkSudokuColors else LightSudokuColors
    CompositionLocalProvider(LocalSudokuColors provides colors) {
        MaterialTheme(colorScheme = colors.toMaterialScheme(darkTheme), content = content)
    }
}

/** Material components inherit the same tokens, so nothing falls back to Material's own purple. */
private fun SudokuColors.toMaterialScheme(darkTheme: Boolean) =
    if (darkTheme) {
        darkColorScheme(
            primary = accent,
            onPrimary = onAccent,
            background = background,
            onBackground = onSurface,
            surface = surface,
            onSurface = onSurface,
            error = mistake,
        )
    } else {
        lightColorScheme(
            primary = accent,
            onPrimary = onAccent,
            background = background,
            onBackground = onSurface,
            surface = surface,
            onSurface = onSurface,
            error = mistake,
        )
    }
