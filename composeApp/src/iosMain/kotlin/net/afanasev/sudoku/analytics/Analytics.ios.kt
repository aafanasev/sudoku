package net.afanasev.sudoku.analytics

/**
 * The Firebase iOS SDK is linked into the Xcode project, not into this framework, so Swift installs
 * the sink at launch and this module never links against Firebase at all.
 */
object IosAnalytics {

    /** Receives an event name and its parameters already flattened to Foundation types. */
    var sink: ((String, Map<String, Any>) -> Unit)? = null
}

/**
 * Reads the sink per event rather than capturing it, so ordering between Firebase setup and the
 * first composition does not matter. Events logged before Swift arrives are dropped — a missing
 * report is always preferable to a crash on launch.
 */
actual fun createAnalytics(): Analytics = Analytics { event ->
    IosAnalytics.sink?.invoke(event.name, event.parameters.toFoundationValues())
}

private fun Map<String, AnalyticsValue>.toFoundationValues(): Map<String, Any> =
    mapValues { (_, value) ->
        when (value) {
            is AnalyticsValue.Text -> value.value
            is AnalyticsValue.Count -> value.value
        }
    }
