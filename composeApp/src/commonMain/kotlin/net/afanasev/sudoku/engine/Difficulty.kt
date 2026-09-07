package net.afanasev.sudoku.engine

/**
 * A difficulty is a target clue count paired with the band of techniques the puzzle must demand.
 *
 * The technique band is what actually separates the levels: it rejects a 28-clue puzzle that happens
 * to fall to plain singles, which would otherwise ship as "Hard".
 */
enum class Difficulty(val label: String, val targetGivens: Int, val techniqueRanks: IntRange) {
    EASY("Easy", targetGivens = 42, techniqueRanks = Technique.NAKED_SINGLE.rank..Technique.HIDDEN_SINGLE.rank),
    MEDIUM("Medium", targetGivens = 34, techniqueRanks = Technique.HIDDEN_SINGLE.rank..Technique.NAKED_PAIR.rank),
    HARD("Hard", targetGivens = 28, techniqueRanks = Technique.LOCKED_CANDIDATES.rank..Technique.X_WING.rank),
    EXPERT("Expert", targetGivens = 24, techniqueRanks = Technique.HIDDEN_PAIR.rank..Technique.X_WING.rank),
    EXTREME("Extreme", targetGivens = 20, techniqueRanks = Technique.NAKED_TRIPLE.rank..Technique.X_WING.rank),
}
