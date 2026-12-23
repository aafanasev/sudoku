import { Technique } from './logicalSolver'

export const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'] as const

export type Difficulty = (typeof DIFFICULTIES)[number]

type Level = {
  targetGivens: number
  easiestTechnique: Technique
  hardestTechnique: Technique
}

/**
 * A level is a target clue count paired with the band of techniques the puzzle
 * must demand. The band is what separates the levels: it rejects a 24-clue
 * puzzle that happens to fall to plain singles.
 */
export const LEVELS: Record<Difficulty, Level> = {
  easy: {
    targetGivens: 34,
    easiestTechnique: Technique.NakedSingle,
    hardestTechnique: Technique.HiddenSingle,
  },
  medium: {
    targetGivens: 28,
    easiestTechnique: Technique.HiddenSingle,
    hardestTechnique: Technique.NakedPair,
  },
  hard: {
    targetGivens: 24,
    easiestTechnique: Technique.LockedCandidates,
    hardestTechnique: Technique.XWing,
  },
  expert: {
    targetGivens: 20,
    easiestTechnique: Technique.HiddenPair,
    hardestTechnique: Technique.XWing,
  },
}
