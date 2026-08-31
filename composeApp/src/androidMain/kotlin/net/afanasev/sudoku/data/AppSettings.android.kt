package net.afanasev.sudoku.data

import android.content.Context
import com.russhwolf.settings.Settings
import com.russhwolf.settings.SharedPreferencesSettings

/**
 * Android needs a Context to reach SharedPreferences, which the common code has no way to supply.
 * MainActivity hands the application context over before any Composable asks for settings.
 */
object AndroidSettingsContext {
    lateinit var applicationContext: Context
}

actual fun createSettings(): Settings {
    val preferences = AndroidSettingsContext.applicationContext
        .getSharedPreferences("sudoku", Context.MODE_PRIVATE)
    return SharedPreferencesSettings(preferences)
}
