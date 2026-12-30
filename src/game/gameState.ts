import { ALL_UNITS, CELLS, DIGITS, EMPTY, PEERS, SIZE } from '../engine/grid'
import { Puzzle } from '../engine/puzzleGenerator'
import { Random } from '../engine/random'

export const MAX_MISTAKES = 3
export const MAX_HINTS = 3

/** While 'finishing', the game fills itself in and takes no more input. */
export type GameStatus = 'playing' | 'finishing' | 'won' | 'lost'

/** A single edit, kept so it can be undone. Hints are deliberately not recorded. */
type Move = { index: number; previousValue: number }

/**
 * The complete state of one game. Every player action below is a pure function
 * that returns the next state, or the same object when the action is refused.
 */
export type GameState = {
  puzzle: Puzzle
  cells: number[]
  revealed: number[]
  /** Cells the game has filled in by itself since the player tapped Finish. */
  autoFilled: number[]
  selectedIndex: number | null
  mistakes: number
  hintsUsed: number
  elapsedSeconds: number
  status: GameStatus
  history: Move[]
  /** Whether the statistics already include this game. */
  isCounted: boolean
}

/**
 * The first cell holding the most common digit, or the lowest of the digits that
 * tie. Selecting it lights up that digit all over the board.
 */
const mostCommonDigitCell = (cells: number[]) => {
  const count = (digit: number) => cells.filter((cell) => cell === digit).length
  const mostCommon = DIGITS.reduce((best, digit) =>
    count(digit) > count(best) ? digit : best,
  )
  return cells.indexOf(mostCommon)
}

export const newGame = (puzzle: Puzzle): GameState => ({
  puzzle,
  cells: puzzle.givens,
  revealed: [],
  autoFilled: [],
  selectedIndex: mostCommonDigitCell(puzzle.givens),
  mistakes: 0,
  hintsUsed: 0,
  elapsedSeconds: 0,
  status: 'playing',
  history: [],
  isCounted: false,
})

export const isOver = (game: GameState) =>
  game.status === 'won' || game.status === 'lost'

/**
 * Whether a move makes this a played game, which the first change to the board
 * does. Opening a game or selecting cells doesn't, and undoing that first move
 * and playing on doesn't count it again.
 */
export const startsCounting = (before: GameState, after: GameState) =>
  !before.isCounted && after.cells !== before.cells

export const isGiven = (game: GameState, index: number) =>
  game.puzzle.givens[index] !== EMPTY

/** Givens and cells revealed by a hint are fixed. */
export const isLocked = (game: GameState, index: number) =>
  isGiven(game, index) || game.revealed.includes(index)

export const isMistake = (game: GameState, index: number) =>
  game.cells[index] !== EMPTY &&
  game.cells[index] !== game.puzzle.solution[index]

/** The cells of every row, column and box that a move has just completed. */
export const justCompleted = (before: GameState, after: GameState) => {
  const isComplete = (game: GameState, unit: number[]) =>
    unit.every((index) => game.cells[index] === game.puzzle.solution[index])
  return ALL_UNITS.filter(
    (unit) => isComplete(after, unit) && !isComplete(before, unit),
  ).flat()
}

/** How many of a digit are still missing from the board. */
export const remaining = (game: GameState, digit: number) =>
  SIZE - game.cells.filter((cell) => cell === digit).length

export const hintsRemaining = (game: GameState) => MAX_HINTS - game.hintsUsed

const hintableCells = (game: GameState) =>
  CELLS.filter((index) => game.cells[index] !== game.puzzle.solution[index])

export const canUseHint = (game: GameState) =>
  game.status === 'playing' &&
  hintsRemaining(game) > 0 &&
  hintableCells(game).length > 0

export const canUndo = (game: GameState) =>
  game.status === 'playing' && game.history.length > 0

export const canErase = (game: GameState) =>
  game.status === 'playing' &&
  game.selectedIndex !== null &&
  !isLocked(game, game.selectedIndex) &&
  game.cells[game.selectedIndex] !== EMPTY

/** Whether the rules leave a single digit for the cell as the board stands. */
const isObvious = (cells: number[], index: number) =>
  DIGITS.filter((digit) => PEERS[index].every((peer) => cells[peer] !== digit))
    .length === 1

/**
 * The game is as good as won when there are no mistakes on the board and every
 * empty cell is obvious. Nothing is left to work out, only to fill in.
 */
export const canFinish = (game: GameState) =>
  game.status === 'playing' &&
  CELLS.every((index) =>
    game.cells[index] === EMPTY
      ? isObvious(game.cells, index)
      : !isMistake(game, index),
  )

const replacing = (cells: number[], index: number, value: number) =>
  cells.map((cell, i) => (i === index ? value : cell))

const withResolvedStatus = (game: GameState): GameState => {
  if (game.mistakes >= MAX_MISTAKES) return { ...game, status: 'lost' }
  if (hintableCells(game).length === 0) return { ...game, status: 'won' }
  return game
}

export const select = (game: GameState, index: number): GameState =>
  game.status !== 'playing' || game.selectedIndex === index
    ? game
    : { ...game, selectedIndex: index }

/** Moves the selection by one cell, stopping at the edges of the board. */
export const moveSelection = (
  game: GameState,
  rows: number,
  cols: number,
): GameState => {
  if (game.selectedIndex === null) {
    return select(game, Math.floor(CELLS.length / 2))
  }
  const clamp = (value: number) => Math.min(SIZE - 1, Math.max(0, value))
  const row = clamp(Math.floor(game.selectedIndex / SIZE) + rows)
  const col = clamp((game.selectedIndex % SIZE) + cols)
  return select(game, row * SIZE + col)
}

/**
 * Places a digit in the selected cell. Entering the digit already there clears
 * the cell. A digit already on the board nine times is refused.
 */
export const enterDigit = (game: GameState, digit: number): GameState => {
  const index = game.selectedIndex
  if (
    index === null ||
    game.status !== 'playing' ||
    isLocked(game, index) ||
    remaining(game, digit) <= 0
  ) {
    return game
  }
  const previousValue = game.cells[index]
  if (previousValue === digit) return erase(game)

  const isWrong = digit !== game.puzzle.solution[index]
  return withResolvedStatus({
    ...game,
    cells: replacing(game.cells, index, digit),
    mistakes: game.mistakes + (isWrong ? 1 : 0),
    history: [...game.history, { index, previousValue }],
  })
}

/** Clears the selected cell. Mistakes already counted are not refunded. */
export const erase = (game: GameState): GameState => {
  const index = game.selectedIndex
  if (index === null || !canErase(game)) return game
  return {
    ...game,
    cells: replacing(game.cells, index, EMPTY),
    history: [...game.history, { index, previousValue: game.cells[index] }],
  }
}

export const undo = (game: GameState): GameState => {
  const last = game.history[game.history.length - 1]
  if (!last || !canUndo(game)) return game
  return {
    ...game,
    // A hint may have fixed this cell since the move, and it stays fixed.
    cells: isLocked(game, last.index)
      ? game.cells
      : replacing(game.cells, last.index, last.previousValue),
    selectedIndex: last.index,
    history: game.history.slice(0, -1),
  }
}

/** Reveals one correct digit, in an empty cell or in one holding a mistake. */
export const revealHint = (
  game: GameState,
  random: Random = Math.random,
): GameState => {
  if (!canUseHint(game)) return game
  const targets = hintableCells(game)
  const target = targets[Math.floor(random() * targets.length)]
  return withResolvedStatus({
    ...game,
    cells: replacing(game.cells, target, game.puzzle.solution[target]),
    revealed: [...game.revealed, target],
    hintsUsed: game.hintsUsed + 1,
    selectedIndex: target,
  })
}

/** Hands the rest of the board over to the game, which stops the clock. */
export const finish = (game: GameState): GameState =>
  canFinish(game)
    ? { ...game, status: 'finishing', selectedIndex: null, autoFilled: [] }
    : game

/** Fills in the next cell of a game that is finishing, or wins a full board. */
export const finishNextCell = (game: GameState): GameState => {
  if (game.status !== 'finishing') return game
  const next = game.cells.indexOf(EMPTY)
  if (next === -1) return withResolvedStatus(game)
  return {
    ...game,
    cells: replacing(game.cells, next, game.puzzle.solution[next]),
    autoFilled: [...game.autoFilled, next],
  }
}

export const tick = (game: GameState): GameState =>
  game.status === 'playing'
    ? { ...game, elapsedSeconds: game.elapsedSeconds + 1 }
    : game
