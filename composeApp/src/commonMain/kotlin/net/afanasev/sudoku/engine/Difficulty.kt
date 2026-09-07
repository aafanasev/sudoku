package net.afanasev.sudoku.engine

/**
 * A difficulty is a target clue count paired with the band of techniques the puzzle must demand.
 *
 * The technique band is what actually separates the levels: it rejects a 24-clue puzzle that happens
 * to fall to plain singles, which would otherwise ship as "Hard".
 *
 * The player-facing name is not here: it is translated, and the engine has no locale. See
 * `Difficulty.label()` in the ui package.
 */
enum class Difficulty(val targetGivens: Int, val techniqueRanks: IntRange) {
    EASY(targetGivens = 34, techniqueRanks = Technique.NAKED_SINGLE.rank..Technique.HIDDEN_SINGLE.rank),
    MEDIUM(targetGivens = 28, techniqueRanks = Technique.HIDDEN_SINGLE.rank..Technique.NAKED_PAIR.rank),
    HARD(targetGivens = 24, techniqueRanks = Technique.LOCKED_CANDIDATES.rank..Technique.X_WING.rank),
    EXPERT(targetGivens = 20, techniqueRanks = Technique.HIDDEN_PAIR.rank..Technique.X_WING.rank),
}
