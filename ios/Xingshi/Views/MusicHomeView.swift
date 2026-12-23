import SwiftUI

struct MusicHomeView: View {
    @EnvironmentObject var app: AppStore
    @EnvironmentObject var music: MusicStore
    @Environment(\.xsTheme) private var theme
    var onOpenPlayer: () -> Void

    @State private var selectedListId: String? = nil
    @State private var query = ""
    @State private var showListEditor = false
    @State private var newListName = ""
    @State private var newListIntro = ""

    private var selectedList: XSMusicList? {
        let id = selectedListId ?? app.data.music.currentListId ?? "default"
        return app.data.music.lists.first { $0.id == id } ?? app.data.music.lists.first
    }

    private var selectedSongs: [XSMusicEntry] {
        let songs = selectedList?.songs ?? []
        switch selectedList?.sort ?? "" {
        case "title": return songs.sorted { selectedList?.sortDir == "desc" ? $0.title > $1.title : $0.title < $1.title }
        case "artist": return songs.sorted { selectedList?.sortDir == "desc" ? $0.displayArtist > $1.displayArtist : $0.displayArtist < $1.displayArtist }
        case "duration": return songs.sorted { selectedList?.sortDir == "desc" ? $0.duration > $1.duration : $0.duration < $1.duration }
        default: return songs
        }
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: XSMetrics.s5) {
                header
                searchArea
                if !app.data.music.lists.isEmpty { playlistStrip }
                if !music.searchResults.isEmpty { searchResultsSection }
                songSection
            }
            .padding(.horizontal, XSMetrics.page)
            .padding(.top, XSMetrics.s3)
            .padding(.bottom, XSMetrics.s6)
        }
        .background(theme.bg.ignoresSafeArea())
        .alert("新建歌单", isPresented: $showListEditor) {
            TextField("歌单名称", text: $newListName)
            TextField("简介（可选）", text: $newListIntro)
            Button("取消", role: .cancel) { resetListEditor() }
            Button("创建") { createList() }
        }
        .onAppear {
            if selectedListId == nil { selectedListId = app.data.music.currentListId ?? "default" }
        }
    }

    // MARK: 头部
    private var header: some View {
        HStack(alignment: .firstTextBaseline) {
            VStack(alignment: .leading, spacing: 4) {
                Text("音乐")
                    .font(XSFont.title)
                    .foregroundStyle(theme.ink)
                Text("\(app.data.music.lists.count) 个歌单 · \(music.allEntries.count) 首歌曲")
                    .font(XSFont.caption)
                    .foregroundStyle(theme.muted)
            }
            Spacer()
            if let entry = music.currentEntry {
                Button {
                    onOpenPlayer()
                } label: {
                    Label(music.isPlaying ? "正在播放" : "继续播放", systemImage: "waveform")
                        .font(XSFont.captionEmphasis)
                        .foregroundStyle(theme.accent)
                }
                .buttonStyle(.plain)
                .accessibilityLabel("打开播放器：\(entry.title)")
            }
        }
    }

    // MARK: 搜索
    private var searchArea: some View {
        VStack(alignment: .leading, spacing: XSMetrics.s2) {
            HStack(spacing: XSMetrics.s2) {
                Image(systemName: "magnifyingglass")
                    .font(.system(size: 15))
                    .foregroundStyle(theme.muted)
                TextField("搜索歌曲或歌手", text: $query)
                    .font(XSFont.body)
                    .foregroundStyle(theme.ink)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .onSubmit { startSearch() }
                if music.searching {
                    ProgressView().tint(theme.accent)
                } else if !query.isEmpty {
                    Button {
                        query = ""
                        music.searchResults = []
                        music.searchError = ""
                    } label: {
                        Image(systemName: "xmark.circle.fill")
                            .foregroundStyle(theme.muted)
                    }
                    .buttonStyle(.plain)
                }
                Button("搜索") { startSearch() }
                    .font(XSFont.captionEmphasis)
                    .foregroundStyle(theme.accent)
                    .buttonStyle(.plain)
            }
            .padding(.horizontal, XSMetrics.s3)
            .frame(minHeight: 48)
            .background(theme.surface)
            .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))

            if !music.searchError.isEmpty {
                Text(music.searchError)
                    .font(XSFont.caption)
                    .foregroundStyle(theme.red)
            }
        }
    }

    private func startSearch() {
        let q = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !q.isEmpty else { return }
        guard app.data.settings.onlineSearch else {
            app.showToast("请先在设置中开启在线搜索")
            return
        }
        Task { await music.search(q) }
    }

    // MARK: 歌单
    private var playlistStrip: some View {
        VStack(alignment: .leading, spacing: XSMetrics.s3) {
            XSSectionHeader(title: "歌单", trailing: "新建") {
                resetListEditor()
                showListEditor = true
            }
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: XSMetrics.s3) {
                    ForEach(app.data.music.lists) { list in
                        playlistCard(list)
                    }
                    Button {
                        resetListEditor()
                        showListEditor = true
                    } label: {
                        VStack(spacing: XSMetrics.s2) {
                            Image(systemName: "plus")
                                .font(.system(size: 22, weight: .light))
                                .foregroundStyle(theme.inkSoft)
                            Text("新建歌单")
                                .font(XSFont.caption)
                                .foregroundStyle(theme.muted)
                        }
                        .frame(width: 118, height: 118)
                        .background(theme.surface)
                        .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusL, style: .continuous))
                    }
                    .buttonStyle(.plain)
                }
                .padding(.vertical, 2)
            }
        }
    }

    private func playlistCard(_ list: XSMusicList) -> some View {
        let active = (selectedListId ?? app.data.music.currentListId ?? "default") == list.id
        return Button {
            selectedListId = list.id
            music.searchResults = []
        } label: {
            VStack(alignment: .leading, spacing: XSMetrics.s2) {
                ZStack {
                    RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous)
                        .fill(theme.accentSoft)
                    Image(systemName: list.id == "default" ? "music.note.list" : "music.note")
                        .font(.system(size: 26, weight: .light))
                        .foregroundStyle(theme.accent)
                }
                .frame(width: 118, height: 78)
                Text(list.name)
                    .font(XSFont.bodyEmphasis)
                    .foregroundStyle(theme.ink)
                    .lineLimit(1)
                Text("\(list.songs.count) 首")
                    .font(XSFont.caption)
                    .foregroundStyle(theme.muted)
            }
            .frame(width: 118, alignment: .leading)
            .padding(XSMetrics.s2)
            .background(active ? theme.accentSoft : theme.surface)
            .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusL, style: .continuous))
        }
        .buttonStyle(.plain)
    }

    private func resetListEditor() {
        newListName = ""
        newListIntro = ""
    }

    private func createList() {
        let name = newListName.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !name.isEmpty else {
            app.showToast("歌单名称不能为空")
            return
        }
        var list = XSMusicList(id: UUID().uuidString, name: name, intro: newListIntro.trimmingCharacters(in: .whitespacesAndNewlines))
        list.songs = []
        app.data.music.lists.append(list)
        selectedListId = list.id
        resetListEditor()
        app.showToast("已创建歌单")
    }

    // MARK: 搜索结果
    private var searchResultsSection: some View {
        VStack(alignment: .leading, spacing: XSMetrics.s2) {
            XSSectionHeader(title: "在线结果", trailing: "\(music.searchResults.count) 首")
            VStack(spacing: XSMetrics.s2) {
                ForEach(music.searchResults) { entry in
                    HStack(spacing: XSMetrics.s3) {
                        ZStack {
                            RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous)
                                .fill(theme.surface2)
                            Image(systemName: "music.note")
                                .foregroundStyle(theme.muted)
                        }
                        .frame(width: 44, height: 44)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(entry.title)
                                .font(XSFont.body)
                                .foregroundStyle(theme.ink)
                                .lineLimit(1)
                            Text(entry.displayArtist)
                                .font(XSFont.caption)
                                .foregroundStyle(theme.muted)
                                .lineLimit(1)
                        }
                        Spacer(minLength: 0)
                        Button {
                            music.addOnlineResult(entry, toListId: selectedList?.id)
                            app.showToast("已加入 \(selectedList?.name ?? "歌单")")
                        } label: {
                            Image(systemName: "plus.circle")
                                .font(.system(size: 22))
                                .foregroundStyle(theme.accent)
                                .frame(width: 40, height: 40)
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel("把 \(entry.title) 加入歌单")
                    }
                    .padding(.horizontal, XSMetrics.s3)
                    .padding(.vertical, XSMetrics.s2)
                    .background(theme.surface)
                    .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
                }
            }
        }
    }

    // MARK: 歌曲列表
    private var songSection: some View {
        VStack(alignment: .leading, spacing: XSMetrics.s2) {
            XSSectionHeader(title: selectedList?.name ?? "歌曲", trailing: "\(selectedSongs.count) 首")
            if selectedSongs.isEmpty {
                XSEmptyState(
                    icon: "music.note",
                    text: "这个歌单还没有歌曲",
                    hint: "解析页保存背景音乐，或在上方搜索后加入歌单"
                )
            } else {
                VStack(spacing: XSMetrics.s2) {
                    ForEach(Array(selectedSongs.enumerated()), id: \.element.id) { index, entry in
                        songRow(entry, index: index)
                    }
                }
            }
        }
    }

    private func songRow(_ entry: XSMusicEntry, index: Int) -> some View {
        let isCurrent = app.data.music.currentId == entry.id
        return HStack(spacing: XSMetrics.s3) {
            Button {
                music.play(entry: entry, listId: selectedList?.id, autoPlay: true)
            } label: {
                ZStack {
                    RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous)
                        .fill(isCurrent ? theme.accentSoft : theme.surface2)
                    if isCurrent && music.isPlaying {
                        Image(systemName: "waveform")
                            .font(.system(size: 16))
                            .foregroundStyle(theme.accent)
                    } else {
                        Text("\(index + 1)")
                            .font(XSFont.caption)
                            .foregroundStyle(theme.muted)
                    }
                }
                .frame(width: 44, height: 44)
            }
            .buttonStyle(.plain)

            Button {
                music.play(entry: entry, listId: selectedList?.id, autoPlay: true)
            } label: {
                VStack(alignment: .leading, spacing: 2) {
                    Text(entry.title.isEmpty ? "未命名歌曲" : entry.title)
                        .font(isCurrent ? XSFont.bodyEmphasis : XSFont.body)
                        .foregroundStyle(isCurrent ? theme.accent : theme.ink)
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

            if entry.fav {
                Image(systemName: "heart.fill")
                    .font(.system(size: 12))
                    .foregroundStyle(theme.accent)
            }
            Text(XSFormat.duration(entry.duration))
                .font(XSFont.caption)
                .foregroundStyle(theme.muted)

            Menu {
                Button {
                    toggleFav(entry)
                } label: {
                    Label(entry.fav ? "取消收藏" : "收藏", systemImage: entry.fav ? "heart.slash" : "heart")
                }
                Button(role: .destructive) {
                    removeSong(entry)
                } label: {
                    Label("从歌单移除", systemImage: "trash")
                }
            } label: {
                Image(systemName: "ellipsis")
                    .font(.system(size: 15))
                    .foregroundStyle(theme.muted)
                    .frame(width: 36, height: 40)
            }
        }
        .padding(.horizontal, XSMetrics.s3)
        .padding(.vertical, XSMetrics.s1)
        .background(isCurrent ? theme.accentSoft : theme.surface)
        .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
    }

    private func listIndex(of entry: XSMusicEntry) -> (Int, Int)? {
        for li in app.data.music.lists.indices {
            if let si = app.data.music.lists[li].songs.firstIndex(where: { $0.id == entry.id }) {
                return (li, si)
            }
        }
        return nil
    }

    private func toggleFav(_ entry: XSMusicEntry) {
        if let (li, si) = listIndex(of: entry) {
            app.data.music.lists[li].songs[si].fav.toggle()
        }
    }

    private func removeSong(_ entry: XSMusicEntry) {
        if let (li, si) = listIndex(of: entry) {
            app.data.music.lists[li].songs.remove(at: si)
            app.showToast("已从歌单移除")
        }
    }
}
