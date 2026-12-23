import {
  ALL_CANDIDATES,
  ALL_UNITS,
  BOX_UNITS,
  boxOf,
  CELLS,
  COL_UNITS,
  colOf,
  countBits,
  digitToBit,
  DIGITS,
  EMPTY,
  LINE_UNITS,
  lowestDigit,
  PEERS,
  ROW_UNITS,
  rowOf,
} from './grid'

/** Solving techniques a human would use, ordered by how demanding they are. */
export enum Technique {
  NakedSingle = 1,
  HiddenSingle,
  LockedCandidates,
  NakedPair,
  HiddenPair,
  NakedTriple,
  XWing,
}

/** Puzzle values plus the candidate mask of every empty cell, kept in sync. */
class Board {
  readonly values: number[]
  readonly candidates: number[]

  constructor(puzzle: readonly number[]) {
    this.values = [...puzzle]
    this.candidates = CELLS.map((index) =>
      puzzle[index] !== EMPTY
        ? 0
        : PEERS[index].reduce(
            (mask, peer) => mask & ~digitToBit(puzzle[peer]),
            ALL_CANDIDATES,
          ),
    )
  }

  get isSolved() {
    return !this.values.includes(EMPTY)
  }

  place(index: number, digit: number) {
    this.values[index] = digit
    this.candidates[index] = 0
    for (const peer of PEERS[index]) this.candidates[peer] &= ~digitToBit(digit)
  }

  hosts(unit: readonly number[], digit: number) {
    return unit.filter((cell) => this.candidates[cell] & digitToBit(digit))
  }

  /** Removes the digits of `mask` from the unit's other cells. */
  eliminate(
    unit: readonly number[],
    mask: number,
    isTarget: (cell: number) => boolean,
  ) {
    let changed = false
    for (const cell of unit) {
      if (this.candidates[cell] & mask && isTarget(cell)) {
        this.candidates[cell] &= ~mask
        changed = true
      }
    }
    return changed
  }
}

/** The value `of` gives for every cell, or null when the cells differ. */
const shared = (cells: number[], of: (cell: number) => number) =>
  cells.length > 0 && cells.every((cell) => of(cell) === of(cells[0]))
    ? of(cells[0])
    : null

/** A cell whose candidate set has collapsed to a single digit. */
const applyNakedSingle = (board: Board) => {
  const cell = CELLS.find((index) => countBits(board.candidates[index]) === 1)
  if (cell === undefined) return false
  board.place(cell, lowestDigit(board.candidates[cell]))
  return true
}

/** A digit that fits in only one cell of a unit. */
const applyHiddenSingle = (board: Board) => {
  for (const unit of ALL_UNITS) {
    for (const digit of DIGITS) {
      const hosts = board.hosts(unit, digit)
      if (hosts.length === 1) {
        board.place(hosts[0], digit)
        return true
      }
    }
  }
  return false
}

/**
 * Pointing: a digit confined to one line inside a box leaves the rest of that line.
 * Claiming: a digit confined to one box inside a line leaves the rest of that box.
 */
const applyLockedCandidates = (board: Board) => {
  for (const digit of DIGITS) {
    const bit = digitToBit(digit)
    for (const unit of BOX_UNITS) {
      const hosts = board.hosts(unit, digit)
      const outside = (cell: number) => !unit.includes(cell)
      const row = shared(hosts, rowOf)
      if (row !== null && board.eliminate(ROW_UNITS[row], bit, outside)) {
        return true
      }
      const col = shared(hosts, colOf)
      if (col !== null && board.eliminate(COL_UNITS[col], bit, outside)) {
        return true
      }
    }
    for (const line of LINE_UNITS) {
      const box = shared(board.hosts(line, digit), boxOf)
      const outside = (cell: number) => !line.includes(cell)
      if (box !== null && board.eliminate(BOX_UNITS[box], bit, outside)) {
        return true
      }
    }
  }
  return false
}

/** Two cells in a unit with the same two candidates claim both digits. */
const applyNakedPair = (board: Board) => {
  for (const unit of ALL_UNITS) {
    const pairs = unit.filter((cell) => countBits(board.candidates[cell]) === 2)
    for (const first of pairs) {
      const mask = board.candidates[first]
      const owners = pairs.filter((cell) => board.candidates[cell] === mask)
      if (
        owners.length === 2 &&
        board.eliminate(unit, mask, (cell) => !owners.includes(cell))
      ) {
        return true
      }
    }
  }
  return false
}

/** Two digits that fit in only the same two cells push out everything else. */
const applyHiddenPair = (board: Board) => {
  for (const unit of ALL_UNITS) {
    for (const first of DIGITS) {
      const hosts = board.hosts(unit, first)
      if (hosts.length !== 2) continue
      for (const second of DIGITS.slice(first)) {
        const others = board.hosts(unit, second)
        if (
          others.length !== 2 ||
          others.some((cell, i) => cell !== hosts[i])
        ) {
          continue
        }
        const mask = digitToBit(first) | digitToBit(second)
        if (board.eliminate(hosts, ALL_CANDIDATES & ~mask, () => true)) {
          return true
        }
      }
    }
  }
  return false
}

/** Three cells in a unit whose candidates together span exactly three digits. */
const applyNakedTriple = (board: Board) => {
  for (const unit of ALL_UNITS) {
    const cells = unit.filter((cell) => {
      const count = countBits(board.candidates[cell])
      return count === 2 || count === 3
    })
    for (let a = 0; a < cells.length; a++) {
      for (let b = a + 1; b < cells.length; b++) {
        for (let c = b + 1; c < cells.length; c++) {
          const owners = [cells[a], cells[b], cells[c]]
          const mask = owners.reduce(
            (sum, cell) => sum | board.candidates[cell],
            0,
          )
          if (
            countBits(mask) === 3 &&
            board.eliminate(unit, mask, (cell) => !owners.includes(cell))
          ) {
            return true
          }
        }
      }
    }
  }
  return false
}

const findXWing = (
  board: Board,
  digit: number,
  lines: number[][],
  crossLines: number[][],
  crossOf: (cell: number) => number,
) => {
  for (let a = 0; a < lines.length; a++) {
    const first = board.hosts(lines[a], digit)
    if (first.length !== 2) continue
    for (let b = a + 1; b < lines.length; b++) {
      const second = board.hosts(lines[b], digit)
      if (
        second.length !== 2 ||
        second.some((cell, i) => crossOf(cell) !== crossOf(first[i]))
      ) {
        continue
      }
      const corners = [...first, ...second]
      const crossCells = first.flatMap((cell) => crossLines[crossOf(cell)])
      if (
        board.eliminate(
          crossCells,
          digitToBit(digit),
          (cell) => !corners.includes(cell),
        )
      ) {
        return true
      }
    }
  }
  return false
}

/**
 * A digit restricted to the same two columns in two rows (or the transpose)
 * cannot appear anywhere else in those columns.
 */
const applyXWing = (board: Board) =>
  DIGITS.some(
    (digit) =>
      findXWing(board, digit, ROW_UNITS, COL_UNITS, colOf) ||
      findXWing(board, digit, COL_UNITS, ROW_UNITS, rowOf),
  )

const TECHNIQUES: [Technique, (board: Board) => boolean][] = [
  [Technique.NakedSingle, applyNakedSingle],
  [Technique.HiddenSingle, applyHiddenSingle],
  [Technique.LockedCandidates, applyLockedCandidates],
  [Technique.NakedPair, applyNakedPair],
  [Technique.HiddenPair, applyHiddenPair],
  [Technique.NakedTriple, applyNakedTriple],
  [Technique.XWing, applyXWing],
]

/**
 * Rates a puzzle by solving it the way a player would: the hardest technique
 * that was unavoidable, or null when these techniques are not enough.
 */
export const hardestTechnique = (
  puzzle: readonly number[],
): Technique | null => {
  const board = new Board(puzzle)
  let hardest: Technique | null = null
  while (!board.isSolved) {
    const applied = TECHNIQUES.find(([, apply]) => apply(board))
    if (!applied) return null
    if (hardest === null || applied[0] > hardest) hardest = applied[0]
  }
  return hardest
}
