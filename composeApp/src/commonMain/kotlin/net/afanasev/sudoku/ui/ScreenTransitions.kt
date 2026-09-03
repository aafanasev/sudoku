package net.afanasev.sudoku.ui

import androidx.compose.animation.AnimatedContentTransitionScope
import androidx.compose.animation.AnimatedContentTransitionScope.SlideDirection
import androidx.compose.animation.ContentTransform
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.togetherWith

private const val SLIDE_MILLIS = 280
private const val FADE_OUT_MILLIS = 90
private const val FADE_IN_MILLIS = 220

/**
 * Lateral slide for travel between the menu and the board. Going deeper pushes the incoming screen
 * in from the trailing edge; coming back reverses it, so the gesture reads as retracing a step.
 */
fun <S> AnimatedContentTransitionScope<S>.lateralSlide(isForward: Boolean): ContentTransform {
    val direction = if (isForward) SlideDirection.Left else SlideDirection.Right
    val spec = tween<Float>(SLIDE_MILLIS)
    return slideIntoContainer(direction, tween(SLIDE_MILLIS)) + fadeIn(spec) togetherWith
        slideOutOfContainer(direction, tween(SLIDE_MILLIS)) + fadeOut(spec)
}

/**
 * Fade-through for the board giving way to its result and back. The two are the same destination in
 * different states rather than a step in either direction, so neither one should appear to travel:
 * the outgoing screen clears first, then the incoming one grows in over the empty background.
 */
fun fadeThrough(): ContentTransform {
    val enter = tween<Float>(FADE_IN_MILLIS, delayMillis = FADE_OUT_MILLIS)
    return fadeIn(enter) + scaleIn(enter, initialScale = 0.94f) togetherWith fadeOut(tween(FADE_OUT_MILLIS))
}
