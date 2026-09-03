import SwiftUI
import FirebaseCore
import FirebaseAnalytics
import ComposeApp

@main
struct iOSApp: App {

    init() {
        FirebaseApp.configure()
        // The shared framework does not link against Firebase, so it reports through this sink.
        // Qualified because ComposeApp exports an `Analytics` type of its own.
        IosAnalytics.shared.sink = { name, parameters in
            FirebaseAnalytics.Analytics.logEvent(name, parameters: parameters)
        }
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
