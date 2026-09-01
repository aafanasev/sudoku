package net.afanasev.sudoku.ui

/** Formats elapsed seconds as m:ss, widening to h:mm:ss only when a game runs past an hour. */
fun formatDuration(totalSeconds: Int): String {
    val hours = totalSeconds / 3600
    val minutes = (totalSeconds % 3600) / 60
    val seconds = totalSeconds % 60
    return if (hours > 0) {
        "$hours:${minutes.padded()}:${seconds.padded()}"
    } else {
        "$minutes:${seconds.padded()}"
    }
}

private fun Int.padded() = toString().padStart(2, '0')
