package net.afanasev.sudoku.ui

import androidx.compose.runtime.Composable
import net.afanasev.sudoku.engine.Difficulty
import net.afanasev.sudoku.resources.Res
import net.afanasev.sudoku.resources.difficulty_easy
import net.afanasev.sudoku.resources.difficulty_expert
import net.afanasev.sudoku.resources.difficulty_hard
import net.afanasev.sudoku.resources.difficulty_medium
import org.jetbrains.compose.resources.StringResource
import org.jetbrains.compose.resources.stringResource

/** The player-facing name of a level, in the current locale. */
@Composable
fun Difficulty.label(): String = stringResource(labelResource)

/**
 * Exhaustive by construction, so a level added to the engine fails to compile until it is named
 * here rather than shipping as its enum constant.
 */
private val Difficulty.labelResource: StringResource
    get() = when (this) {
        Difficulty.EASY -> Res.string.difficulty_easy
        Difficulty.MEDIUM -> Res.string.difficulty_medium
        Difficulty.HARD -> Res.string.difficulty_hard
        Difficulty.EXPERT -> Res.string.difficulty_expert
    }
