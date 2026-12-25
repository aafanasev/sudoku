import { ALL_UNITS, EMPTY } from './grid'

/**
 * The empty cells in an order where each one is the last gap in its row, column
 * or box when its turn comes, or null when the board can't be filled that way.
 */
export const lastGapOrder = (cells: readonly number[]): number[] | null => {
  const gaps = new Set(cells.flatMap((cell, i) => (cell === EMPTY ? [i] : [])))
  const order: number[] = []
  while (gaps.size > 0) {
    const last = ALL_UNITS.map((unit) =>
      unit.filter((index) => gaps.has(index)),
    ).find((unitGaps) => unitGaps.length === 1)
    if (!last) return null
    order.push(last[0])
    gaps.delete(last[0])
  }
  return order
}
