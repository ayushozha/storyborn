import SwiftUI

@main
struct StorybornApp: App {
    @State private var director = DirectorState()

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environment(director)
                .preferredColorScheme(.light)
                .tint(StorybornColors.vermilion)
        }
    }
}
