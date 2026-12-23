import SwiftUI

struct PlayerView: View {
    @EnvironmentObject var app: AppStore
    @EnvironmentObject var music: MusicStore
    @Environment(\.xsTheme) private var theme
    @Environment(\.dismiss) private var dismiss

    @State private var seeking: Double? = nil
    @State private var showLyricEditor = false
    @State private var lyricDraft = ""
    @State private var lyricTransDraft = ""

    var body: some View {
        ZStack {
            theme.bg.ignoresSafeArea()
            if let entry = music.currentEntry {
                content(entry)
            } else {
                VStack(spacing: XSMetrics.s4) {
                    XSEmptyState(icon: "music.note", text: "还没有正在播放的歌曲", hint: "到音乐页选择一首歌开始播放")
                    Button("关闭") { dismiss() }
                        .buttonStyle(XSTextButtonStyle())
                }
                .padding(XSMetrics.s5)
            }
        }
        .sheet(isPresented: $showLyricEditor) {
            lyricEditor
                .environment(\.xsTheme, theme)
        }
    }

    // MARK: 主内容
    private func content(_ entry: XSMusicEntry) -> some View {
        ScrollView {
            VStack(alignment: .leading, spacing: XSMetrics.s5) {
                topBar(entry)
                cover(entry)
                meta(entry)
                progressBar
                controls(entry)
                lyricSection(entry)
                volumeBar
            }
            .padding(.horizontal, XSMetrics.s5)
            .padding(.top, XSMetrics.s3)
            .padding(.bottom, XSMetrics.s6)
        }
    }

    private func topBar(_ entry: XSMusicEntry) -> some View {
        HStack {
            Button {
                dismiss()
            } label: {
                Image(systemName: "chevron.down")
                    .font(.system(size: 18, weight: .semibold))
                    .foregroundStyle(theme.ink)
                    .frame(width: 40, height: 40)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel("收起播放器")

            Spacer()
            Text(music.isPlaying ? "正在播放" : "已暂停")
                .font(XSFont.caption)
                .foregroundStyle(theme.muted)
            Spacer()

            Button {
                let label = music.cycleMode()
                app.showToast(label)
            } label: {
                Image(systemName: modeIcon)
                    .font(.system(size: 16))
                    .foregroundStyle(theme.inkSoft)
                    .frame(width: 40, height: 40)
                    .contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel(music.modeLabel())
        }
    }

    private var modeIcon: String {
        switch app.data.music.mode {
        case "single": return "repeat.1"
        case "shuffle": return "shuffle"
        case "order": return "arrow.right"
        default: return "repeat"
        }
    }

    // MARK: 封面
    private func cover(_ entry: XSMusicEntry) -> some View {
        VStack(spacing: XSMetrics.s3) {
            ZStack {
                RoundedRectangle(cornerRadius: XSMetrics.radiusL, style: .continuous)
                    .fill(theme.surface2)
                MusicCoverImage(entry: entry)
                    .clipShape(RoundedRectangle(cornerRadius: app.data.music.coverStyle == "circle" ? 140 : XSMetrics.radiusL, style: .continuous))
            }
            .frame(width: 260, height: 260)
            .scaleEffect(app.data.music.coverPulse && music.isPlaying ? 1.015 : 1)
            .animation(.easeInOut(duration: 0.6), value: music.isPlaying)

            if app.data.music.spectrumOn {
                HStack(alignment: .bottom, spacing: 3) {
                    ForEach(Array(music.spectrum.enumerated()), id: \.offset) { _, value in
                        Capsule()
                            .fill(theme.accent.opacity(0.8))
                            .frame(width: 3, height: max(3, CGFloat(value) * 30))
                    }
                }
                .frame(height: 32)
                .accessibilityHidden(true)
            }
        }
        .frame(maxWidth: .infinity)
    }

    // MARK: 标题
    private func meta(_ entry: XSMusicEntry) -> some View {
        VStack(alignment: .leading, spacing: XSMetrics.s1) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(entry.title.isEmpty ? "未命名歌曲" : entry.title)
                        .font(XSFont.title)
                        .foregroundStyle(theme.ink)
                        .lineLimit(2)
                    Text(entry.displayArtist)
                        .font(XSFont.body)
                        .foregroundStyle(theme.muted)
                        .lineLimit(1)
                }
                Spacer(minLength: XSMetrics.s2)
                Button {
                    toggleFav(entry)
                } label: {
                    Image(systemName: entry.fav ? "heart.fill" : "heart")
                        .font(.system(size: 20))
                        .foregroundStyle(entry.fav ? theme.accent : theme.muted)
                        .frame(width: 44, height: 44)
                }
                .buttonStyle(.plain)
                .accessibilityLabel(entry.fav ? "取消收藏" : "收藏")
            }
        }
    }

    // MARK: 进度
    private var progressBar: some View {
        VStack(spacing: XSMetrics.s1) {
            Slider(
                value: Binding(
                    get: { seeking ?? min(max(music.currentTime, 0), max(music.duration, 0.01)) },
                    set: { seeking = $0 }
                ),
                in: 0...max(music.duration, 0.01),
                onEditingChanged: { editing in
                    if !editing, let value = seeking {
                        music.seek(to: value)
                        seeking = nil
                    }
                }
            )
            .tint(theme.accent)
            .disabled(music.duration <= 0)

            HStack {
                Text(XSFormat.duration(seeking ?? music.currentTime))
                Spacer()
                Text(music.duration > 0 ? "-" + XSFormat.duration(max(music.duration - (seeking ?? music.currentTime), 0)) : "--:--")
            }
            .font(XSFont.caption)
            .foregroundStyle(theme.muted)
        }
    }

    // MARK: 控制
    private func controls(_ entry: XSMusicEntry) -> some View {
        HStack(spacing: XSMetrics.s6) {
            Button {
                music.previous()
            } label: {
                Image(systemName: "backward.end.fill")
                    .font(.system(size: 24))
                    .foregroundStyle(theme.ink)
                    .frame(width: 48, height: 48)
            }
            .buttonStyle(.plain)
            .accessibilityLabel("上一首")

            Button {
                music.toggle()
            } label: {
                ZStack {
                    Circle().fill(theme.accent)
                    if music.loadingTrack {
                        ProgressView().tint(theme.onAccent)
                    } else {
                        Image(systemName: music.isPlaying ? "pause.fill" : "play.fill")
                            .font(.system(size: 24, weight: .semibold))
                            .foregroundStyle(theme.onAccent)
                            .offset(x: music.isPlaying ? 0 : 2)
                    }
                }
                .frame(width: 68, height: 68)
            }
            .buttonStyle(.plain)
            .accessibilityLabel(music.isPlaying ? "暂停" : "播放")

            Button {
                music.next(auto: false)
            } label: {
                Image(systemName: "forward.end.fill")
                    .font(.system(size: 24))
                    .foregroundStyle(theme.ink)
                    .frame(width: 48, height: 48)
            }
            .buttonStyle(.plain)
            .accessibilityLabel("下一首")
        }
        .frame(maxWidth: .infinity)

    }

    // MARK: 歌词
    private func lyricSection(_ entry: XSMusicEntry) -> some View {
        VStack(alignment: .leading, spacing: XSMetrics.s3) {
            HStack {
                Text("歌词")
                    .font(XSFont.headline)
                    .foregroundStyle(theme.ink)
                Spacer()
                Menu {
                    Button("仅原文") { app.data.settings.lyricBilingual = "orig" }
                    Button("仅译文") { app.data.settings.lyricBilingual = "trans" }
                    Button("双语") { app.data.settings.lyricBilingual = "both" }
                    Divider()
                    Button("歌词提前 0.5 秒") { adjustOffset(entry, delta: -500) }
                    Button("歌词延后 0.5 秒") { adjustOffset(entry, delta: 500) }
                    Button("重置歌词偏移") { adjustOffset(entry, reset: true) }
                    Divider()
                    Button("编辑歌词") {
                        lyricDraft = entry.lyrics
                        lyricTransDraft = entry.lyricsTrans
                        showLyricEditor = true
                    }
                    Button("重新获取歌词") {
                        music.fetchLyricsIfNeeded(for: entry)
                    }
                } label: {
                    Image(systemName: "ellipsis.circle")
                        .font(.system(size: 20))
                        .foregroundStyle(theme.inkSoft)
                        .frame(width: 40, height: 40)
                }
            }

            if music.lyrics.isEmpty {
                Text(entry.lyrics.isEmpty ? "暂无歌词" : "歌词加载中")
                    .font(XSFont.body)
                    .foregroundStyle(theme.muted)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.vertical, XSMetrics.s5)
            } else {
                ScrollViewReader { proxy in
                    ScrollView {
                        VStack(alignment: .leading, spacing: XSMetrics.s3) {
                            ForEach(Array(music.lyrics.enumerated()), id: \.element.id) { index, line in
                                lyricLineView(line, index: index)
                                    .id(index)
                                    .onTapGesture {
                                        music.seek(to: max(line.time - (entry.lyricOffset / 1000), 0))
                                    }
                            }
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.vertical, XSMetrics.s3)
                    }
                    .frame(maxHeight: 240)
                    .onChange(of: music.currentLine) { _, newValue in
                        guard newValue >= 0 else { return }
                        withAnimation(.easeInOut(duration: 0.25)) {
                            proxy.scrollTo(newValue, anchor: .center)
                        }
                    }
                }
            }
        }
        .padding(XSMetrics.s4)
        .background(theme.surface)
        .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusL, style: .continuous))
    }

    @ViewBuilder
    private func lyricLineView(_ line: XSLyricLine, index: Int) -> some View {
        let active = index == music.currentLine
        let size = 15 * app.data.settings.lyricSize
        VStack(alignment: lyricAlignment, spacing: XSMetrics.s1) {
            if app.data.settings.lyricBilingual != "trans" || line.trans.isEmpty {
                Text(line.text.isEmpty ? " " : line.text)
                    .font(.system(size: size, weight: active ? .semibold : .regular, design: lyricFontDesign))
                    .foregroundStyle(active ? theme.ink : theme.muted.opacity(0.8))
                    .multilineTextAlignment(textAlignment)
            }
            if app.data.settings.lyricBilingual != "orig", !line.trans.isEmpty {
                Text(line.trans)
                    .font(.system(size: max(size - 3, 11), design: lyricFontDesign))
                    .foregroundStyle(active ? theme.inkSoft : theme.muted.opacity(0.7))
                    .multilineTextAlignment(textAlignment)
            }
        }
        .frame(maxWidth: .infinity, alignment: frameAlignment)
        .opacity(app.data.settings.lyricBlur && !active ? 0.45 : 1)
    }

    private var lyricAlignment: HorizontalAlignment {
        switch app.data.settings.lyricAlign {
        case "center": return .center
        case "right": return .trailing
        default: return .leading
        }
    }

    private var lyricFontDesign: Font.Design {
        switch app.data.settings.lyricFamily {
        case "serif": return .serif
        case "rounded": return .rounded
        default: return .default
        }
    }

    private var textAlignment: TextAlignment {
        switch app.data.settings.lyricAlign {
        case "center": return .center
        case "right": return .trailing
        default: return .leading
        }
    }

    private var frameAlignment: Alignment {
        switch app.data.settings.lyricAlign {
        case "center": return .center
        case "right": return .trailing
        default: return .leading
        }
    }

    // MARK: 音量
    private var volumeBar: some View {
        HStack(spacing: XSMetrics.s3) {
            Image(systemName: "speaker.fill")
                .font(.system(size: 12))
                .foregroundStyle(theme.muted)
            Slider(
                value: Binding(
                    get: { app.data.music.volume },
                    set: { newValue in
                        app.data.music.volume = newValue
                        music.updateVolume()
                    }
                ),
                in: 0...100
            )
            .tint(theme.accent)
            Image(systemName: "speaker.wave.3.fill")
                .font(.system(size: 12))
                .foregroundStyle(theme.muted)
        }
    }

    // MARK: 编辑歌词
    private var lyricEditor: some View {
        VStack(alignment: .leading, spacing: XSMetrics.s4) {
            HStack {
                Text("编辑歌词")
                    .font(XSFont.headline)
                    .foregroundStyle(theme.ink)
                Spacer()
                Button("取消") { showLyricEditor = false }
                    .font(XSFont.body)
                    .foregroundStyle(theme.muted)
                Button("保存") { saveLyrics() }
                    .font(XSFont.bodyEmphasis)
                    .foregroundStyle(theme.accent)
            }
            Text("原文，每行一句，可带 [mm:ss.xx] 时间标签")
                .font(XSFont.caption)
                .foregroundStyle(theme.muted)
            TextEditor(text: $lyricDraft)
                .font(XSFont.body)
                .foregroundStyle(theme.ink)
                .scrollContentBackground(.hidden)
                .padding(XSMetrics.s2)
                .background(theme.surface2)
                .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
            Text("译文（可选）")
                .font(XSFont.caption)
                .foregroundStyle(theme.muted)
            TextEditor(text: $lyricTransDraft)
                .font(XSFont.body)
                .foregroundStyle(theme.ink)
                .scrollContentBackground(.hidden)
                .padding(XSMetrics.s2)
                .background(theme.surface2)
                .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
                .frame(maxHeight: 120)
        }
        .padding(XSMetrics.s5)
        .background(theme.bg.ignoresSafeArea())
    }

    private func saveLyrics() {
        guard let entry = music.currentEntry else { return }
        music.setLyrics(lyricDraft, trans: lyricTransDraft, for: entry.id)
        showLyricEditor = false
        app.showToast("歌词已更新")
    }

    // MARK: 数据修改
    private func toggleFav(_ entry: XSMusicEntry) {
        for li in app.data.music.lists.indices {
            if let si = app.data.music.lists[li].songs.firstIndex(where: { $0.id == entry.id }) {
                app.data.music.lists[li].songs[si].fav.toggle()
                return
            }
        }
    }

    private func adjustOffset(_ entry: XSMusicEntry, delta: Double = 0, reset: Bool = false) {
        for li in app.data.music.lists.indices {
            if let si = app.data.music.lists[li].songs.firstIndex(where: { $0.id == entry.id }) {
                app.data.music.lists[li].songs[si].lyricOffset = reset ? 0 : app.data.music.lists[li].songs[si].lyricOffset + delta
                return
            }
        }
    }
}

/// 封面：优先本地 dataURL / 沙盒文件，其次远程地址，最后占位图标。
struct MusicCoverImage: View {
    @Environment(\.xsTheme) private var theme
    let entry: XSMusicEntry

    private var localImage: UIImage? {
        let data = entry.coverData
        if data.isEmpty { return nil }
        if data.hasPrefix("data:") { return XSImageCodec.image(from: data) }
        if data.hasPrefix("http") { return nil }
        let saved = XSPaths.savedDir.appendingPathComponent(data)
        if let image = UIImage(contentsOfFile: saved.path) { return image }
        let docs = XSPaths.documents.appendingPathComponent(data)
        return UIImage(contentsOfFile: docs.path)
    }

    var body: some View {
        if let image = localImage {
            Image(uiImage: image)
                .resizable()
                .scaledToFill()
        } else {
            let remote = entry.coverData.hasPrefix("http") ? entry.coverData : entry.coverRemote
            if !remote.isEmpty {
                AsyncImage(url: URL(string: remote)) { phase in
                    if let image = phase.image {
                        image.resizable().scaledToFill()
                    } else {
                        placeholder
                    }
                }
            } else {
                placeholder
            }
        }
    }

    private var placeholder: some View {
        Image(systemName: "music.note")
            .font(.system(size: 56, weight: .light))
            .foregroundStyle(theme.muted.opacity(0.6))
            .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}
