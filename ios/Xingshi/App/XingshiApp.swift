import SwiftUI

@main
struct XingshiApp: App {
    @StateObject private var app: AppStore
    @StateObject private var music: MusicStore
    @Environment(\.scenePhase) private var scenePhase

    init() {
        let store = AppStore()
        _app = StateObject(wrappedValue: store)
        _music = StateObject(wrappedValue: MusicStore(app: store))
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(app)
                .environmentObject(music)
                .onOpenURL { url in
                    guard let comps = URLComponents(url: url, resolvingAgainstBaseURL: false) else { return }
                    let text = comps.queryItems?.first(where: { $0.name == "url" || $0.name == "text" })?.value ?? ""
                    if !text.isEmpty {
                        Task { await app.parse(text) }
                    }
                }
        }
        .onChange(of: scenePhase) { _, phase in
            if phase != .active { app.persistNow() }
        }
    }
}
