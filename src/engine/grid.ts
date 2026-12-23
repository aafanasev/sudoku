export const SIZE = 9
export const BOX_SIZE = 3
export const CELL_COUNT = SIZE * SIZE
export const EMPTY = 0

/** Bits 1..9 set. A candidate set is a mask where bit N means "N is possible". */
export const ALL_CANDIDATES = 0b1111111110

export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

export const digitToBit = (digit: number) => 1 << digit

/** The digit of the lowest bit in a non-empty mask. */
export const lowestDigit = (mask: number) => 31 - Math.clz32(mask & -mask)

export const countBits = (mask: number) => {
  let count = 0
  for (let rest = mask; rest !== 0; rest &= rest - 1) count++
  return count
}

export const rowOf = (index: number) => Math.floor(index / SIZE)

export const colOf = (index: number) => index % SIZE

export const boxOf = (index: number) =>
  Math.floor(rowOf(index) / BOX_SIZE) * BOX_SIZE +
  Math.floor(colOf(index) / BOX_SIZE)

export const CELLS = Array.from({ length: CELL_COUNT }, (_, index) => index)

const unitsBy = (unitOf: (index: number) => number) =>
  Array.from({ length: SIZE }, (_, unit) =>
    CELLS.filter((index) => unitOf(index) === unit),
  )

export const ROW_UNITS = unitsBy(rowOf)
export const COL_UNITS = unitsBy(colOf)
export const BOX_UNITS = unitsBy(boxOf)
export const LINE_UNITS = [...ROW_UNITS, ...COL_UNITS]
export const ALL_UNITS = [...LINE_UNITS, ...BOX_UNITS]

export const sharesUnit = (index: number, other: number) =>
  rowOf(index) === rowOf(other) ||
  colOf(index) === colOf(other) ||
  boxOf(index) === boxOf(other)

/** Cells sharing a row, column or box with each cell, excluding the cell itself. */
export const PEERS = CELLS.map((index) =>
  CELLS.filter((other) => other !== index && sharesUnit(index, other)),
)
