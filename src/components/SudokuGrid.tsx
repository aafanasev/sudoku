import { useLayoutEffect, useRef } from 'preact/hooks'
import { strings } from '../constants/strings'
import {
  BOX_SIZE,
  colOf,
  EMPTY,
  ROW_UNITS,
  rowOf,
  sharesUnit,
  SIZE,
} from '../engine/grid'
import { GameState, isGiven, isMistake, justCompleted } from '../game/gameState'

type Props = {
  game: GameState
  onSelect: (index: number) => void
}

/** Selection wins over mistakes, which win over the softer context highlights. */
const cellBackground = (game: GameState, index: number) => {
  const selected = game.selectedIndex
  const digit = game.cells[index]
  if (selected === index) return 'bg-cell-selected'
  if (isMistake(game, index)) return 'bg-cell-mistake'
  if (selected === null) return 'bg-cell'
  if (digit !== EMPTY && digit === game.cells[selected]) {
    return 'bg-cell-same-digit'
  }
  return sharesUnit(index, selected) ? 'bg-cell-peer' : 'bg-cell'
}

const digitColor = (game: GameState, index: number) => {
  if (isGiven(game, index)) return 'text-given'
  if (isMistake(game, index)) return 'text-mistake'
  return game.revealed.includes(index) ? 'text-revealed' : 'text-entered'
}

const isBeingFilled = (game: GameState, index: number) =>
  game.status === 'finishing' && game.autoFilled.includes(index)

/** Lights up completed rows, columns and boxes, spreading from the new digit. */
const useCompletionWave = (
  board: { current: HTMLElement | null },
  game: GameState,
) => {
  const previous = useRef(game)

  useLayoutEffect(() => {
    const before = previous.current
    previous.current = game
    const placed = game.cells.findIndex((digit, i) => digit !== before.cells[i])
    const cells = board.current?.querySelectorAll('[role=gridcell]')
    // No ripple while the game fills in the board by itself.
    if (placed === -1 || !cells || game.status === 'finishing') return

    for (const index of justCompleted(before, game)) {
      const distance =
        Math.abs(rowOf(index) - rowOf(placed)) +
        Math.abs(colOf(index) - colOf(placed))
      cells[index].animate([{ backgroundColor: 'var(--cell-completed)' }, {}], {
        duration: 700,
        delay: distance * 70,
        easing: 'ease-out',
      })
    }
  }, [game.cells])
}

/** The separating lines, drawn over the cells so that they are continuous. */
const GridLines = () => {
  const lines = Array.from({ length: SIZE - 1 }, (_, i) => i + 1)
  const isBoxEdge = (line: number) => line % BOX_SIZE === 0
  const path = (positions: number[]) =>
    positions.map((at) => `M${at} 0V${SIZE}M0 ${at}H${SIZE}`).join('')
  return (
    <>
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        shape-rendering="crispEdges"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d={path(lines.filter((line) => !isBoxEdge(line)))}
          vector-effect="non-scaling-stroke"
          className="stroke-outline"
          stroke-width="1"
        />
        <path
          d={path(lines.filter(isBoxEdge))}
          vector-effect="non-scaling-stroke"
          className="stroke-outline-strong"
          stroke-width="2"
        />
      </svg>
      <div className="pointer-events-none absolute inset-0 border-2 border-outline-strong" />
    </>
  )
}

export const SudokuGrid = ({ game, onSelect }: Props) => {
  const board = useRef<HTMLDivElement>(null)
  useCompletionWave(board, game)

  // Selection follows the finger: the board handles the pointer instead of each
  // cell, so a drag carries the selection from cell to cell.
  const selectUnderPointer = (event: PointerEvent) => {
    if (!board.current || event.buttons === 0) return
    const box = board.current.getBoundingClientRect()
    const col = Math.floor(((event.clientX - box.left) / box.width) * SIZE)
    const row = Math.floor(((event.clientY - box.top) / box.height) * SIZE)
    if (row >= 0 && row < SIZE && col >= 0 && col < SIZE) {
      onSelect(row * SIZE + col)
    }
  }

  return (
    <div
      ref={board}
      role="grid"
      aria-label={strings.board}
      className="relative w-full cursor-pointer touch-none overflow-hidden bg-cell"
      style={{ height: 'var(--board)' }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        selectUnderPointer(event)
      }}
      onPointerMove={selectUnderPointer}
    >
      {ROW_UNITS.map((unit, row) => (
        <div key={row} role="row" className="flex h-[calc(100%/9)]">
          {unit.map((index, col) => {
            const digit = game.cells[index]
            return (
              <div
                key={index}
                role="gridcell"
                aria-label={strings.cell(row + 1, col + 1, digit || null)}
                aria-selected={game.selectedIndex === index}
                aria-invalid={isMistake(game, index)}
                className={`board-digit flex flex-1 items-center justify-center ${cellBackground(game, index)} ${digitColor(game, index)} ${isBeingFilled(game, index) ? 'filled-in' : ''}`}
                // For screen readers, which click without a pointer.
                onClick={() => onSelect(index)}
              >
                {digit !== EMPTY && <span>{digit}</span>}
              </div>
            )
          })}
        </div>
      ))}
      <GridLines />
    </div>
  )
}
