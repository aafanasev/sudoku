package net.afanasev.sudoku.data

import com.russhwolf.settings.Settings

/** Platform-backed key-value store: SharedPreferences on Android, NSUserDefaults on iOS. */
expect fun createSettings(): Settings
