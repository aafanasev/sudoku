package net.afanasev.sudoku.analytics

import android.os.Bundle
import com.google.firebase.Firebase
import com.google.firebase.analytics.FirebaseAnalytics
import com.google.firebase.analytics.analytics

/**
 * Firebase bootstraps itself from google-services.json through its own ContentProvider, so unlike
 * AppSettings this needs no Context handed over from MainActivity.
 */
actual fun createAnalytics(): Analytics = FirebaseAnalyticsReporter(Firebase.analytics)

private class FirebaseAnalyticsReporter(private val firebase: FirebaseAnalytics) : Analytics {
    override fun log(event: AnalyticsEvent) = firebase.logEvent(event.name, event.parameters.toBundle())
}

private fun Map<String, AnalyticsValue>.toBundle() = Bundle().apply {
    forEach { (key, value) ->
        when (value) {
            is AnalyticsValue.Text -> putString(key, value.value)
            is AnalyticsValue.Count -> putLong(key, value.value)
        }
    }
}
