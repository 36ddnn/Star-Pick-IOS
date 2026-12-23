import Foundation
import AVFoundation
import MediaPlayer
import Combine
import SwiftUI

struct XSLyricLine: Identifiable, Hashable {
    let id = UUID()
    let time: Double
    var text: String
    var trans: String = ""
}

@MainActor
final class MusicStore: ObservableObject {
    unowned let app: AppStore
    private let player = AVPlayer()
    private var timeObserver: Any?
    private var endObserver: NSObjectProtocol?
    private var loadTask: Task<Void, Never>?
    private var searchTask: Task<Void, Never>?

    @Published var isPlaying = false
    @Published var currentTime: Double = 0
    @Published var duration: Double = 0
    @Published var playingId: String? = nil
    @Published var playingListId: String? = nil
    @Published var lyrics: [XSLyricLine] = []
    @Published var currentLine: Int = -1
    @Published var loadingTrack = false
    @Published var searchResults: [XSMusicEntry] = []
    @Published var searching = false
    @Published var searchPlatform = "wy"
    @Published var searchError = ""
    @Published var spectrum: [Double] = Array(repeating: 0.15, count: 32)
    private var spectrumTimer: Timer?

    init(app: AppStore) {
        self.app = app
        configureSession()
        configureRemote()
        timeObserver = player.addPeriodicTimeObserver(forInterval: CMTime(seconds: 0.25, preferredTimescale: 600), queue: .main) { [weak self] time in
            Task { @MainActor in self?.tick(time.seconds) }
        }
        endObserver = NotificationCenter.default.addObserver(forName: .AVPlayerItemDidPlayToEndTime, object: nil, queue: .main) { [weak self] note in
            Task { @MainActor in
                guard let self, let item = note.object as? AVPlayerItem, item === self.player.currentItem else { return }
                self.handleTrackEnd()
            }
        }
        spectrumTimer = Timer.scheduledTimer(withTimeInterval: 0.12, repeats: true) { [weak self] _ in
            Task { @MainActor in self?.updateSpectrum() }
        }
        if let volume = Optional(app.data.music.volume) {
            player.volume = Float(max(0, min(1, (volume / 100) * Double(app.data.music.volumeGain) / 100)))
        }
    }

    // MARK: 会话 / 锁屏控制
    private func configureSession() {
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback, mode: .default)
            try session.setActive(true)
        } catch {
            XSLog.warn("音频会话配置失败：\(error.localizedDescription)")
        }
    }

    private func configureRemote() {
        let center = MPRemoteCommandCenter.shared()
        center.playCommand.addTarget { [weak self] _ in
            Task { @MainActor in self?.resume() }
            return .success
        }
        center.pauseCommand.addTarget { [weak self] _ in
            Task { @MainActor in self?.pause() }
            return .success
        }
        center.togglePlayPauseCommand.addTarget { [weak self] _ in
            Task { @MainActor in self?.toggle() }
            return .success
        }
        center.nextTrackCommand.addTarget { [weak self] _ in
            Task { @MainActor in self?.next(auto: false) }
            return .success
        }
        center.previousTrackCommand.addTarget { [weak self] _ in
            Task { @MainActor in self?.previous() }
            return .success
        }
        center.changePlaybackPositionCommand.addTarget { [weak self] event in
            if let e = event as? MPChangePlaybackPositionCommandEvent {
                Task { @MainActor in self?.seek(to: e.positionTime) }
            }
            return .success
        }
    }

    private func updateNowPlaying() {
        guard let entry = currentEntry else {
            MPNowPlayingInfoCenter.default().nowPlayingInfo = nil
            return
        }
        var info: [String: Any] = [
            MPMediaItemPropertyTitle: entry.title,
            MPMediaItemPropertyArtist: entry.displayArtist,
            MPMediaItemPropertyPlaybackDuration: duration,
            MPNowPlayingInfoPropertyElapsedPlaybackTime: currentTime,
            MPNowPlayingInfoPropertyPlaybackRate: isPlaying ? 1.0 : 0.0
        ]
        info[MPNowPlayingInfoPropertyDefaultPlaybackRate] = 1.0
        MPNowPlayingInfoCenter.default().nowPlayingInfo = info
    }

    // MARK: 数据查询
    var currentEntry: XSMusicEntry? {
        guard let id = playingId else { return nil }
        return allEntries.first(where: { $0.id == id })
    }

    var currentList: XSMusicList? {
        guard let id = playingListId else { return nil }
        return app.data.music.lists.first(where: { $0.id == id })
    }

    var currentListSongs: [XSMusicEntry] { currentList?.songs ?? [] }

    var allEntries: [XSMusicEntry] { app.data.music.lists.flatMap { $0.songs } }

    var queueIndex: Int? {
        guard let id = playingId else { return nil }
        return currentListSongs.firstIndex(where: { $0.id == id })
    }

    // MARK: 播放流程
    func toggle() {
        if isPlaying { pause() } else { resume() }
    }

    func pause() {
        player.pause()
        isPlaying = false
        updateNowPlaying()
    }

    func resume() {
        guard playingId != nil, player.currentItem != nil else {
            if let first = app.data.music.lists.first(where: { !$0.songs.isEmpty })?.songs.first {
                play(entry: first, listId: first.listId)
            }
            return
        }
        configureSession()
        player.play()
        isPlaying = true
        updateNowPlaying()
    }

    func play(entry: XSMusicEntry, listId: String? = nil, autoPlay: Bool = true) {
        loadTask?.cancel()
        loadingTrack = true
        isPlaying = false
        let targetList = listId ?? entry.listId
        loadTask = Task { [weak self] in
            guard let self else { return }
            do {
                let url = try await self.resolveURL(for: entry)
                try Task.checkCancellation()
                let item = AVPlayerItem(url: url)
                self.player.replaceCurrentItem(with: item)
                self.playingId = entry.id
                self.playingListId = targetList
                self.duration = entry.duration
                self.currentTime = 0
                self.currentLine = -1
                self.lyrics = XSLyricsParser.parse(entry.lyrics)
                self.isPlaying = autoPlay
                self.loadingTrack = false
                self.configureSession()
                self.player.volume = Float(max(0, min(1, (self.app.data.music.volume / 100) * Double(self.app.data.music.volumeGain) / 100)))
                if autoPlay { self.player.play() }
                self.updateNowPlaying()
                self.markPlaying(entry, listId: targetList)
                if entry.lyrics.isEmpty { self.fetchLyricsIfNeeded(for: entry) }
            } catch {
                if (error as? CancellationError) != nil { return }
                self.loadingTrack = false
                self.isPlaying = false
                self.app.showToast(error.localizedDescription)
                XSLog.error("播放失败：\(error.localizedDescription)")
            }
        }
    }

    private func markPlaying(_ entry: XSMusicEntry, listId: String) {
        if let li = app.data.music.lists.firstIndex(where: { $0.id == listId }),
           let si = app.data.music.lists[li].songs.firstIndex(where: { $0.id == entry.id }) {
            app.data.music.lists[li].songs[si].plays += 1
        }
        app.data.music.currentId = entry.id
        app.data.music.currentListId = listId
        var recent = app.data.music.recentIds.filter { $0 != entry.id }
        recent.insert(entry.id, at: 0)
        app.data.music.recentIds = Array(recent.prefix(200))
    }

    private func resolveURL(for entry: XSMusicEntry) async throws -> URL {
        switch entry.source {
        case "local":
            let p = entry.path
            var candidates: [URL] = []
            if p.hasPrefix("/") { candidates.append(URL(fileURLWithPath: p)) }
            candidates.append(XSPaths.savedDir.appendingPathComponent(p))
            candidates.append(XSPaths.savedDir.appendingPathComponent("\(entry.id).mp3"))
            candidates.append(XSPaths.savedDir.appendingPathComponent("\(entry.id).m4a"))
            candidates.append(XSPaths.savedDir.appendingPathComponent("\(entry.id).wav"))
            for c in candidates where FileManager.default.fileExists(atPath: c.path) { return c }
            throw XSError.notFound
        default:
            if let url = URL(string: entry.src), !entry.src.isEmpty { return url }
            if let online = entry.online {
                if online.platform == "wy" { return try await resolveNetEase(online) }
                if online.platform == "tx" { return try await resolveQQ(online) }
            }
            throw XSError.server("该歌曲没有可用的播放直链，请导入 LX 音源或使用网易云 / QQ 平台")
        }
    }

    private func resolveNetEase(_ online: XSMusicOnline) async throws -> URL {
        let url = "https://music.163.com/api/song/enhance/player/url/v1?id=\(online.songId)&level=standard&encodeType=mp3"
        let resp = try await XSHTTP.request(url: url, headers: ["Referer": "https://music.163.com/", "User-Agent": XSHTTP.userAgent])
        guard let json = XSHTTP.decodeJSON(resp.data) as? [String: Any],
              let data = json["data"] as? [[String: Any]],
              let first = data.first,
              let link = first["url"] as? String, !link.isEmpty else {
            throw XSError.server("网易云未返回播放地址，可能需要登录或会员")
        }
        if let s = URL(string: link) { return s }
        throw XSError.badURL
    }

    private func resolveQQ(_ online: XSMusicOnline) async throws -> URL {
        let payload: [String: Any] = [
            "req_0": [
                "module": "vkey.GetVkeyServer",
                "method": "CgiGetVkey",
                "param": [
                    "guid": "10000",
                    "songmid": [online.songmid.isEmpty ? online.songId : online.songmid],
                    "songtype": [0],
                    "uin": "0",
                    "loginflag": 1,
                    "platform": "20"
                ]
            ]
        ]
        let body = try JSONSerialization.data(withJSONObject: payload)
        let resp = try await XSHTTP.request(url: "https://u.y.qq.com/cgi-bin/musicu.fcg", method: "POST",
                                            headers: ["Referer": "https://y.qq.com/", "Content-Type": "application/json"],
                                            body: body, timeout: 20)
        guard let json = XSHTTP.decodeJSON(resp.data) as? [String: Any],
              let req0 = json["req_0"] as? [String: Any],
              let data = req0["data"] as? [String: Any] else { throw XSError.server("QQ 音乐未返回播放地址") }
        let sip = (data["sip"] as? [String])?.first ?? "https://ws.stream.qqmusic.qq.com/"
        if let midurlinfo = data["midurlinfo"] as? [[String: Any]], let first = midurlinfo.first,
           let purl = first["purl"] as? String, !purl.isEmpty, let u = URL(string: sip + purl) {
            return u
        }
        throw XSError.server("QQ 音乐没有该歌曲的播放权限，请尝试其他歌曲")
    }

    func fetchLyricsIfNeeded(for entry: XSMusicEntry) {
        guard let online = entry.online, entry.lyrics.isEmpty else { return }
        Task { [weak self] in
            guard let self else { return }
            var lyric = ""
            var trans = ""
            if online.platform == "wy" {
                let url = "https://music.163.com/api/song/lyric?id=\(online.songId)&lv=-1&kv=-1&tv=-1"
                if let resp = try? await XSHTTP.request(url: url, headers: ["Referer": "https://music.163.com/"]),
                   let json = XSHTTP.decodeJSON(resp.data) as? [String: Any] {
                    lyric = (json["lrc"] as? [String: Any])?["lyric"] as? String ?? ""
                    trans = (json["tlyric"] as? [String: Any])?["lyric"] as? String ?? ""
                }
            } else if online.platform == "tx" {
                let mid = online.songmid.isEmpty ? online.songId : online.songmid
                let url = "https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg?songmid=\(mid)&format=json&nobase64=1&g_tk=5381"
                if let resp = try? await XSHTTP.request(url: url, headers: ["Referer": "https://y.qq.com/"]),
                   let json = XSHTTP.decodeJSON(resp.data) as? [String: Any] {
                    lyric = json["lyric"] as? String ?? ""
                    trans = json["trans"] as? String ?? ""
                }
            }
            lyric = XSText.decodeHTMLEntities(lyric)
            trans = XSText.decodeHTMLEntities(trans)
            guard !lyric.isEmpty else { return }
            if let li = self.app.data.music.lists.firstIndex(where: { $0.songs.contains(where: { $0.id == entry.id }) }),
               let si = self.app.data.music.lists[li].songs.firstIndex(where: { $0.id == entry.id }) {
                if self.app.data.music.lists[li].songs[si].lyrics.isEmpty {
                    self.app.data.music.lists[li].songs[si].lyrics = String(lyric.prefix(24000))
                    self.app.data.music.lists[li].songs[si].lyricsTrans = String(trans.prefix(24000))
                }
            }
            if self.playingId == entry.id {
                let merged = XSLyricsParser.parse(lyric, trans: trans)
                if !merged.isEmpty { self.lyrics = merged }
            }
        }
    }

    func setLyrics(_ text: String, trans: String = "", for entryId: String) {
        for li in app.data.music.lists.indices {
            if let si = app.data.music.lists[li].songs.firstIndex(where: { $0.id == entryId }) {
                app.data.music.lists[li].songs[si].lyrics = text
                app.data.music.lists[li].songs[si].lyricsTrans = trans
            }
        }
        if playingId == entryId { lyrics = XSLyricsParser.parse(text, trans: app.data.music.lists.flatMap { $0.songs }.first(where: { $0.id == entryId })?.lyricsTrans ?? "") }
    }

    // MARK: 进度 / 歌词
    private func tick(_ seconds: Double) {
        currentTime = seconds.isFinite ? seconds : 0
        if let item = player.currentItem, item.duration.seconds.isFinite, item.duration.seconds > 0 {
            duration = item.duration.seconds
        }
        if !lyrics.isEmpty {
            let t = currentTime + (currentEntry?.lyricOffset ?? 0) / 1000
            var idx = -1
            for (i, line) in lyrics.enumerated() where line.time <= t + 0.15 { idx = i }
            if idx != currentLine { currentLine = idx }
        }
    }

    func seek(to seconds: Double) {
        let t = max(0, min(seconds, duration > 0 ? duration : seconds))
        player.seek(to: CMTime(seconds: t, preferredTimescale: 600))
        currentTime = t
        updateNowPlaying()
    }

    private func handleTrackEnd() {
        if app.data.music.mode == "single" {
            seek(to: 0); player.play(); isPlaying = true
        } else {
            next(auto: true)
        }
    }

    func next(auto: Bool = false) {
        guard let list = currentList, let idx = queueIndex, !list.songs.isEmpty else { return }
        var nextIdx = idx + 1
        switch app.data.music.mode {
        case "single":
            if !auto { nextIdx = (idx + 1) % list.songs.count }
            else { nextIdx = idx }
        case "shuffle":
            if list.songs.count > 1 {
                var r = idx
                while r == idx { r = Int.random(in: 0..<list.songs.count) }
                nextIdx = r
            } else { nextIdx = 0 }
        case "order":
            if nextIdx >= list.songs.count {
                pause()
                currentTime = 0
                if auto { app.showToast("歌单已播放完") }
                return
            }
        default:
            nextIdx = nextIdx % list.songs.count
        }
        let entry = list.songs[nextIdx]
        play(entry: entry, listId: list.id, autoPlay: true)
    }

    func previous() {
        guard let list = currentList, let idx = queueIndex, !list.songs.isEmpty else { return }
        var prevIdx = idx - 1
        switch app.data.music.mode {
        case "shuffle":
            prevIdx = Int.random(in: 0..<list.songs.count)
        case "order":
            if prevIdx < 0 { prevIdx = 0 }
        default:
            if prevIdx < 0 { prevIdx = list.songs.count - 1 }
        }
        play(entry: list.songs[prevIdx], listId: list.id)
    }

    func cycleMode() -> String {
        let order = ["list", "single", "shuffle", "order"]
        let labels = ["list": "列表循环", "single": "单曲循环", "shuffle": "随机播放", "order": "顺序播放"]
        let cur = app.data.music.mode
        let next = order[(order.firstIndex(of: cur) ?? 0) + 1 == order.count ? 0 : (order.firstIndex(of: cur) ?? 0) + 1]
        app.data.music.mode = next
        return labels[next] ?? next
    }

    func modeLabel() -> String {
        switch app.data.music.mode {
        case "single": return "单曲循环"
        case "shuffle": return "随机播放"
        case "order": return "顺序播放"
        default: return "列表循环"
        }
    }

    func updateVolume() {
        let gain = app.data.music.loudnessNorm ? Double(app.data.music.volumeGain) / 100 : 1.0
        player.volume = Float(max(0, min(1, (app.data.music.volume / 100) * gain)))
    }

    private func updateSpectrum() {
        if isPlaying {
            let t = currentTime * 5
            spectrum = (0..<32).map { i in
                let a = sin(t * 0.9 + Double(i) * 0.55)
                let b = sin(t * 0.37 + Double(i) * 0.21 + 1.7)
                let c = Double.random(in: -0.2...0.2)
                return max(0.06, min(1, 0.35 + 0.3 * a + 0.22 * b + c))
            }
        } else {
            spectrum = spectrum.map { $0 > 0.1 ? $0 * 0.88 : 0.08 }
        }
    }

    // MARK: 搜索
    func search(_ query: String) async {
        let q = query.trimmingCharacters(in: .whitespacesAndNewlines)
        if q.isEmpty { return }
        guard app.data.settings.onlineSearch else {
            app.showToast("请先在功能设置中开启互联网搜索并同意说明")
            return
        }
        searching = true
        searchError = ""
        searchResults = []
        defer { searching = false }
        do {
            if searchPlatform == "tx" {
                searchResults = try await searchQQ(q)
            } else {
                searchResults = try await searchNetEase(q)
            }
            if searchResults.isEmpty { searchError = "没有找到相关歌曲" }
        } catch {
            searchError = error.localizedDescription
        }
        searching = false
    }

    private func searchNetEase(_ q: String) async throws -> [XSMusicEntry] {
        let body = "s=\(XSURL.formEncode(q))&type=1&limit=30&offset=0"
        let resp = try await XSHTTP.request(url: "https://music.163.com/api/search/get/web", method: "POST",
                                            headers: ["Referer": "https://music.163.com/", "Content-Type": "application/x-www-form-urlencoded"],
                                            body: body.data(using: .utf8), timeout: 15)
        guard let json = XSHTTP.decodeJSON(resp.data) as? [String: Any],
              let result = json["result"] as? [String: Any],
              let songs = result["songs"] as? [[String: Any]] else { throw XSError.server("网易云搜索失败") }
        return songs.map { s in
            var e = XSMusicEntry()
            e.id = "wy-\(s.int("id"))-\(UUID().uuidString.prefix(6))"
            e.title = s["name"] as? String ?? ""
            let artists = (s["artists"] as? [[String: Any]])?.compactMap { $0["name"] as? String } ?? []
            e.artist = artists.joined(separator: " / ")
            let album = s["album"] as? [String: Any]
            e.coverRemote = album?["picUrl"] as? String ?? ""
            var o = XSMusicOnline()
            o.platform = "wy"; o.songId = String(s.int("id")); o.name = e.title; o.artist = e.artist
            o.duration = (s["duration"] as? Double ?? Double(s.int("duration"))) / 1000
            e.online = o
            e.duration = o.duration
            e.source = "url"
            return e
        }
    }

    private func searchQQ(_ q: String) async throws -> [XSMusicEntry] {
        let url = "https://c.y.qq.com/soso/fcgi-bin/client_search_cp?w=\(XSURL.formEncode(q))&format=json&p=1&n=30&cr=1&new_json=1"
        let resp = try await XSHTTP.request(url: url, headers: ["Referer": "https://y.qq.com/"])
        guard let json = XSHTTP.decodeJSON(resp.data) as? [String: Any],
              let data = json["data"] as? [String: Any],
              let song = data["song"] as? [String: Any],
              let list = song["list"] as? [[String: Any]] else { throw XSError.server("QQ 音乐搜索失败") }
        return list.map { s in
            var e = XSMusicEntry()
            let mid = (s["mid"] as? String) ?? (s["songmid"] as? String) ?? ""
            e.id = "tx-\(mid)-\(UUID().uuidString.prefix(6))"
            e.title = s["name"] as? String ?? s["title"] as? String ?? ""
            let singers = (s["singer"] as? [[String: Any]])?.compactMap { $0["name"] as? String } ?? []
            e.artist = singers.joined(separator: " / ")
            let album = s["album"] as? [String: Any]
            e.coverRemote = album?["mid"] as? String != nil ? "https://y.gtimg.cn/music/photo_new/T002R300x300M000\(album?["mid"] as? String ?? "").jpg" : ""
            var o = XSMusicOnline()
            o.platform = "tx"; o.songId = mid; o.songmid = mid; o.albumMid = album?["mid"] as? String ?? ""
            o.name = e.title; o.artist = e.artist
            o.duration = s["interval"] as? Double ?? 0
            e.online = o; e.duration = o.duration
            e.source = "url"
            return e
        }
    }

    // MARK: 在线结果 → 本地歌单
    func addOnlineResult(_ entry: XSMusicEntry, toListId: String? = nil) {
        let listId = toListId ?? app.data.music.lists.first?.id ?? "default"
        guard let li = app.data.music.lists.firstIndex(where: { $0.id == listId }) else { return }
        var e = entry
        e.id = UUID().uuidString
        e.listId = listId
        e.seq = (app.data.music.lists[li].songs.map { $0.seq }.max() ?? 0) + 1
        e.addedAt = Date().timeIntervalSince1970 * 1000
        app.data.music.lists[li].songs.append(e)
        app.showToast("已加入「\(app.data.music.lists[li].name)」")
    }
}

// MARK: - LRC 解析

enum XSLyricsParser {
    static func parse(_ raw: String, trans: String = "") -> [XSLyricLine] {
        if raw.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty { return [] }
        let transMap = parseTimeMap(trans)
        var lines: [XSLyricLine] = []
        var offsetMs: Double = 0
        if let re = try? NSRegularExpression(pattern: "\\[offset:\\s*([+-]?\\d+)\\s*\\]", options: [.caseInsensitive]) {
            let ns = raw as NSString
            if let m = re.firstMatch(in: raw, range: NSRange(location: 0, length: ns.length)), m.numberOfRanges > 1,
               let v = Double(ns.substring(with: m.range(at: 1))) { offsetMs = v }
        }
        let timeRe = try! NSRegularExpression(pattern: "\\[(\\d{1,2}):(\\d{1,2})(?:[\\.:](\\d{1,3}))?\\]")
        for rawLine in raw.components(separatedBy: .newlines) {
            let line = rawLine.trimmingCharacters(in: .whitespaces)
            if line.isEmpty { continue }
            let ns = line as NSString
            let matches = timeRe.matches(in: line, range: NSRange(location: 0, length: ns.length))
            if matches.isEmpty { continue }
            var content = line
            for m in matches.reversed() { content = (content as NSString).replacingCharacters(in: m.range, with: "") }
            content = content.trimmingCharacters(in: .whitespaces)
            if content.isEmpty { continue }
            content = content.replacingOccurrences(of: "<\\d{1,2}:\\d{1,2}(?:[\\.:]\\d{1,3})?>", with: "", options: .regularExpression)
            if content.isEmpty { continue }
            for m in matches {
                let min = Double(ns.substring(with: m.range(at: 1))) ?? 0
                let sec = Double(ns.substring(with: m.range(at: 2))) ?? 0
                var frac: Double = 0
                if m.range(at: 3).location != NSNotFound {
                    let fs = ns.substring(with: m.range(at: 3))
                    frac = (Double(fs) ?? 0) / pow(10, Double(fs.count))
                }
                let t = min * 60 + sec + frac + offsetMs / 1000
                var item = XSLyricLine(time: t, text: content)
                if let tr = transMap[Int((min * 60 + sec + frac) * 1000)] { item.trans = tr }
                lines.append(item)
            }
        }
        lines.sort { $0.time < $1.time }
        return lines
    }

    private static func parseTimeMap(_ raw: String) -> [Int: String] {
        var map: [Int: String] = [:]
        let re = try! NSRegularExpression(pattern: "\\[(\\d{1,2}):(\\d{1,2})(?:[\\.:](\\d{1,3}))?\\]([^\\[]*)")
        let ns = raw as NSString
        for m in re.matches(in: raw, range: NSRange(location: 0, length: ns.length)) {
            let min = Double(ns.substring(with: m.range(at: 1))) ?? 0
            let sec = Double(ns.substring(with: m.range(at: 2))) ?? 0
            let ms = Double(ns.substring(with: m.range(at: 3))) ?? 0
            let text = ns.substring(with: m.range(at: 4)).trimmingCharacters(in: .whitespacesAndNewlines)
            if !text.isEmpty { map[Int((min * 60 + sec) * 1000 + ms)] = text }
        }
        return map
    }
}
