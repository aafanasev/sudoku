package net.afanasev.sudoku

interface Platform {
    val name: String
}

expect fun getPlatform(): Platform