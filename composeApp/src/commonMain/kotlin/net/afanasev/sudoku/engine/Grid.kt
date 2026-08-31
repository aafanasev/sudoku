package net.afanasev.sudoku.engine

const val SIZE = 9
const val BOX_SIZE = 3
const val CELL_COUNT = SIZE * SIZE
const val EMPTY = 0

/** Bitmask with bits 1..9 set; candidate sets are stored as masks where bit N means "N is possible". */
const val ALL_CANDIDATES = 0b1111111110

fun digitToBit(digit: Int) = 1 shl digit

fun rowOf(index: Int) = index / SIZE

fun colOf(index: Int) = index % SIZE

fun boxOf(index: Int) = (rowOf(index) / BOX_SIZE) * BOX_SIZE + colOf(index) / BOX_SIZE

val ROW_UNITS: Array<IntArray> = Array(SIZE) { row -> IntArray(SIZE) { col -> row * SIZE + col } }

val COL_UNITS: Array<IntArray> = Array(SIZE) { col -> IntArray(SIZE) { row -> row * SIZE + col } }

val BOX_UNITS: Array<IntArray> = Array(SIZE) { box ->
    IntArray(SIZE) { cell ->
        val row = (box / BOX_SIZE) * BOX_SIZE + cell / BOX_SIZE
        val col = (box % BOX_SIZE) * BOX_SIZE + cell % BOX_SIZE
        row * SIZE + col
    }
}

/** Every row, column and box as a flat list, for techniques that scan all units uniformly. */
val ALL_UNITS: Array<IntArray> = ROW_UNITS + COL_UNITS + BOX_UNITS

/** Cells sharing a row, column or box with the given cell, excluding the cell itself. */
val PEERS: Array<IntArray> = Array(CELL_COUNT) { index ->
    val peers = LinkedHashSet<Int>()
    peers += ROW_UNITS[rowOf(index)].toList()
    peers += COL_UNITS[colOf(index)].toList()
    peers += BOX_UNITS[boxOf(index)].toList()
    peers -= index
    peers.toIntArray()
}
