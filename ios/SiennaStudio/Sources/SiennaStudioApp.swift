import SwiftUI

@main
struct SiennaStudioApp: App {
    @State private var store = SiennaPaletteStore()
    @State private var pro = ProStore(app: "sienna", productID: "io.iglustar.sienna.pro")

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environment(store)
                .environment(pro)
                .task { await pro.run() }
                .preferredColorScheme(.light)
        }
    }
}
