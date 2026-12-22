import SwiftUI

@main
struct SiennaStudioApp: App {
    @State private var store = SiennaPaletteStore()

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environment(store)
                .preferredColorScheme(.light)
        }
    }
}
