import SwiftUI

struct RootView: View {
    @EnvironmentObject var app: AppStore
    @EnvironmentObject var music: MusicStore
    @Environment(\.colorScheme) private var systemScheme
    @State private var tab = "home"
    @State private var showPlayer = false
    @State private var cacheTick = 0

    var body: some View {
        let isDark = XSResolvedTheme.isDark(mode: app.data.settings.themeMode, system: systemScheme)
        let theme = XSTheme(isDark: isDark, accentName: app.data.settings.themeColor)
        ZStack {
            theme.bg.ignoresSafeArea()
            TabView(selection: $tab) {
                if app.data.settings.parseEnabled {
                    tabContent {
                        HomeView(onOpenPlayer: { showPlayer = true })
                    }
                    .tabItem { Label("解析", systemImage: "arrow.down.doc") }
                    .tag("home")
                }

                if app.data.settings.savesEnabled {
                    tabContent { SavesView() }
                        .tabItem { Label("保存", systemImage: "tray.full") }
                        .tag("saves")
                }

                if app.data.settings.musicEnabled {
                    tabContent { MusicHomeView(onOpenPlayer: { showPlayer = true }) }
                        .tabItem { Label("音乐", systemImage: "music.note") }
                        .tag("music")
                }

                if app.data.settings.materialEnabled {
                    tabContent { MaterialView(onOpenPlayer: { showPlayer = true }) }
                        .tabItem { Label("素材", systemImage: "square.grid.2x2") }
                        .tag("material")
                }

                tabContent { SettingsView() }
                    .tabItem { Label("设置", systemImage: "gearshape") }
                    .tag("settings")
            }
            .tint(theme.accent)
            .onChange(of: availableTabs) { _, newValue in
                if !newValue.contains(tab) {
                    tab = newValue.first ?? "settings"
                }
            }

            if let message = app.toast {
                VStack {
                    Spacer()
                    XSToast(message: message)
                        .padding(.bottom, music.currentEntry == nil ? 80 : 132)
                }
                .transition(.opacity)
                .allowsHitTesting(false)
            }

            if app.loading {
                ZStack {
                    Color.black.opacity(0.28).ignoresSafeArea()
                    VStack(spacing: XSMetrics.s3) {
                        ProgressView().tint(theme.accent)
                        Text(app.statusText.isEmpty ? "正在解析" : app.statusText)
                            .font(XSFont.body)
                            .foregroundStyle(theme.ink)
                    }
                    .padding(XSMetrics.s5)
                    .background(theme.surface)
                    .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusL, style: .continuous))
                }
            }
        }
        .environment(\.xsTheme, theme)
        .preferredColorScheme(app.data.settings.themeMode == "dark" ? .dark : (app.data.settings.themeMode == "light" ? .light : nil))
        .sheet(isPresented: $showPlayer) {
            PlayerView()
                .environmentObject(app)
                .environmentObject(music)
        }
        .task {
            await app.loadNoticesIfNeeded()
            await app.loadMaterial(force: false)
        }
    }

    @ViewBuilder
    private func tabContent<Content: View>(@ViewBuilder _ content: () -> Content) -> some View {
        VStack(spacing: 0) {
            content()
            if music.currentEntry != nil {
                MiniPlayerBar(onOpen: { showPlayer = true })
            }
        }
    }

    private var availableTabs: [String] {
        var list: [String] = []
        if app.data.settings.parseEnabled { list.append("home") }
        if app.data.settings.savesEnabled { list.append("saves") }
        if app.data.settings.musicEnabled { list.append("music") }
        if app.data.settings.materialEnabled { list.append("material") }
        list.append("settings")
        return list
    }
}

struct MiniPlayerBar: View {
    @EnvironmentObject var app: AppStore
    @EnvironmentObject var music: MusicStore
    @Environment(\.xsTheme) private var theme
    var onOpen: () -> Void

    var body: some View {
        if let entry = music.currentEntry {
            HStack(spacing: XSMetrics.s3) {
                Button(action: onOpen) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(entry.title.isEmpty ? "正在播放" : entry.title)
                            .font(XSFont.bodyEmphasis)
                            .foregroundStyle(theme.ink)
                            .lineLimit(1)
                        Text(entry.displayArtist)
                            .font(XSFont.caption)
                            .foregroundStyle(theme.muted)
                            .lineLimit(1)
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                Button {
                    music.toggle()
                } label: {
                    Image(systemName: music.loadingTrack ? "ellipsis" : (music.isPlaying ? "pause.fill" : "play.fill"))
                        .font(.system(size: 18, weight: .semibold))
                        .foregroundStyle(theme.accent)
                        .frame(width: 44, height: 44)
                }
                .buttonStyle(.plain)
                Button {
                    music.next(auto: false)
                } label: {
                    Image(systemName: "forward.end.fill")
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundStyle(theme.inkSoft)
                        .frame(width: 40, height: 44)
                }
                .buttonStyle(.plain)
            }
            .padding(.horizontal, XSMetrics.s4)
            .padding(.vertical, XSMetrics.s2)
            .background(theme.surface)
        }
    }
}
