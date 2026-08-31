package net.afanasev.sudoku.game

import net.afanasev.sudoku.data.SavedGame
import net.afanasev.sudoku.engine.Puzzle

fun GameState.toSavedGame(): SavedGame = SavedGame(
    givens = puzzle.givens.toList(),
    solution = puzzle.solution.toList(),
    cells = cells,
    revealed = revealed,
    mistakes = mistakes,
    hintsUsed = hintsUsed,
    elapsedSeconds = elapsedSeconds,
    difficulty = puzzle.difficulty,
)

fun SavedGame.toGameState(): GameState = GameState(
    puzzle = Puzzle(givens.toIntArray(), solution.toIntArray(), difficulty),
    cells = cells,
    revealed = revealed,
    mistakes = mistakes,
    hintsUsed = hintsUsed,
    elapsedSeconds = elapsedSeconds,
)
