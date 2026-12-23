import Foundation
import SwiftUI
import Photos

@MainActor
final class AppStore: ObservableObject {
    @Published var data: XSAppData {
        didSet { schedulePersist() }
    }
    @Published var parsed: XSParsedResult?
    @Published var loading = false
    @Published var statusText = ""
    @Published var toast: String?
    @Published var notices: [XSNotice] = []
    @Published var noticesLoaded = false
    @Published var savingItemId: String?
    @Published var saveProgress: [String: Double] = [:]
    @Published var materialLoading = false
    @Published var materialTab = "featured"
    @Published var materialCategory = "all"
    @Published var materialColumns = 2
    @Published var materialQuery = ""
    @Published var saveCategory = "all"
    @Published var showResultExpanded = true

    private var persistTask: Task<Void, Never>?
    private var toastTask: Task<Void, Never>?

    // MARK: 初始化
    init() {
        if let raw = try? Data(contentsOf: XSPaths.dataFile),
           let decoded = try? JSONDecoder().decode(XSAppData.self, from: raw) {
            data = decoded
        } else {
            data = XSAppData()
        }
        if data.settings.onlineSearch == false && data.settings.onlineSearchAgreedAt == 0 { }
    }

    // MARK: 持久化
    func schedulePersist() {
        persistTask?.cancel()
        persistTask = Task { [weak self] in
            try? await Task.sleep(nanoseconds: 400_000_000)
            guard !Task.isCancelled else { return }
            self?.persistNow()
        }
    }

    func persistNow() {
        do {
            let encoder = JSONEncoder()
            let blob = try encoder.encode(data)
            try blob.write(to: XSPaths.dataFile, options: .atomic)
        } catch {
            XSLog.error("保存应用数据失败：\(error.localizedDescription)")
        }
    }

    // MARK: 轻提示
    func showToast(_ message: String) {
        toast = message
        toastTask?.cancel()
        toastTask = Task { [weak self] in
            try? await Task.sleep(nanoseconds: 2_200_000_000)
            guard !Task.isCancelled else { return }
            if self?.toast == message { self?.toast = nil }
        }
    }

    // MARK: 解析
    func parse(_ text: String) async {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.isEmpty { showToast("先粘贴一个链接"); return }
        if loading { return }
        var target = XSText.links(in: trimmed).first ?? ""

        // 主页搜索素材：非链接文本先匹配素材库
        if target.isEmpty && data.settings.homeMaterialSearch && data.settings.materialEnabled {
            await loadMaterial(force: false)
            if let hit = data.materialItems.first(where: { $0.title.localizedCaseInsensitiveContains(trimmed) || $0.link.contains(trimmed) }) {
                target = hit.link
            }
        }
        if target.isEmpty {
            let digits = trimmed.filter { $0.isNumber }
            if trimmed.hasPrefix("http") { target = trimmed } else if digits.count >= 5 && digits.count == trimmed.count {
                // 纯数字视为短链 ID 片段，交给用户确认
                showToast("请输入完整的分享链接")
            } else {
                showToast("没有发现可解析的链接")
            }
            return
        }

        loading = true
        statusText = "正在解析"
        defer { loading = false }
        do {
            var account = data.api
            do {
                account = try await XSParseService.ensureAccount(existing: account)
                data.api = account
            } catch {
                if account == nil { throw error }
            }
            guard let acct = data.api else { throw XSError.server("解析接口未就绪") }
            let raw = try await XSParseService.parse(url: target, account: acct)
            let result = try XSParseService.buildResult(data: raw, url: target, parseMusic: data.settings.parseMusic)
            parsed = result
            addRecord(result)
            // 刷新点数（失败不影响主流程）
            Task { [weak self] in
                if let p = try? await XSParseService.fetchPoints(), let self {
                    if self.data.api != nil { self.data.api?.points = p.points; self.data.api?.status = p.status }
                }
            }
        } catch {
            XSLog.error("解析失败：\(error.localizedDescription)")
            showToast(error.localizedDescription)
        }
    }

    private func addRecord(_ result: XSParsedResult) {
        var rec = XSRecord()
        rec.url = result.url
        rec.title = result.title
        rec.count = result.items.count
        rec.kind = result.items.first?.kind ?? ""
        data.records.removeAll { $0.url == result.url }
        data.records.insert(rec, at: 0)
        if data.records.count > XSConstants.maxRecords { data.records = Array(data.records.prefix(XSConstants.maxRecords)) }
    }

    // MARK: 保存
    func save(_ item: XSMediaItem) async {
        if savingItemId != nil { showToast("正在保存上一项，请稍候"); return }
        savingItemId = item.id
        saveProgress[item.id] = 0
        defer {
            savingItemId = nil
            saveProgress[item.id] = nil
        }
        let title = normalizedTitle(item)
        do {
            switch item.kind {
            case "image", "cover":
                let data = try await XSHTTP.data(url: item.url, timeout: 120)
                try writeLocal(data: data, id: item.id, ext: XSSaveService.fileExtension(for: item.url, fallback: "jpg"), title: title, kind: "image", inPhotos: true)
                do {
                    try await XSSaveService.saveImageToPhotos(data: data)
                    markInPhotos(item.id)
                } catch {
                    showToast("已存到应用文件，相册保存失败：\(error.localizedDescription)")
                }
            case "video":
                let dest = try await XSSaveService.downloadToSaved(url: item.url, id: item.id, fallbackExt: "mp4") { [weak self] p in
                    Task { @MainActor in self?.saveProgress[item.id] = p }
                }
                let attrs = (try? FileManager.default.attributesOfItem(atPath: dest.path)) ?? [:]
                var entry = XSSaveEntry()
                entry.id = item.id; entry.kind = "video"; entry.title = title
                entry.fileName = dest.lastPathComponent; entry.size = (attrs[.size] as? NSNumber)?.int64Value ?? 0
                entry.url = item.url; entry.duration = item.duration
                insertSave(entry)
                do {
                    try await XSSaveService.saveVideoToPhotos(fileURL: dest)
                    markInPhotos(item.id)
                    showToast("已保存到相册")
                } catch {
                    showToast("已存到应用文件，相册保存失败：\(error.localizedDescription)")
                }
            case "live":
                let videoURL = try await XSSaveService.downloadToSaved(url: item.url, id: item.id + "-v", fallbackExt: "mp4") { [weak self] p in
                    Task { @MainActor in self?.saveProgress[item.id] = p }
                }
                let attrs = (try? FileManager.default.attributesOfItem(atPath: videoURL.path)) ?? [:]
                var entry = XSSaveEntry()
                entry.id = item.id; entry.kind = "live"; entry.title = title
                entry.fileName = videoURL.lastPathComponent; entry.size = (attrs[.size] as? NSNumber)?.int64Value ?? 0
                entry.url = item.url; entry.duration = item.duration
                var savedToPhotos = false
                if data.settings.liveSave && !item.cover.isEmpty,
                   let imageData = try? await XSHTTP.data(url: item.cover, timeout: 120) {
                    let imageURL = XSPaths.tmpDir.appendingPathComponent("live-\(item.id).jpg")
                    try? imageData.write(to: imageURL)
                    do {
                        try await XSSaveService.saveLivePhotoToPhotos(imageURL: imageURL, videoURL: videoURL)
                        savedToPhotos = true
                    } catch {
                        XSLog.warn("实况照片写入失败，降级为视频：\(error.localizedDescription)")
                    }
                }
                if !savedToPhotos {
                    do {
                        try await XSSaveService.saveVideoToPhotos(fileURL: videoURL)
                        savedToPhotos = true
                        entry.kind = "video"
                    } catch {
                        XSLog.warn("视频写入相册失败：\(error.localizedDescription)")
                    }
                }
                entry.inPhotos = savedToPhotos
                insertSave(entry)
                showToast(savedToPhotos ? (entry.kind == "live" ? "实况照片已保存" : "视频已保存") : "已存到应用文件，相册保存失败")
            case "music":
                let ext = XSSaveService.fileExtension(for: item.url, fallback: "mp3")
                let dest = try await XSSaveService.downloadToSaved(url: item.url, id: item.id, fallbackExt: ext) { [weak self] p in
                    Task { @MainActor in self?.saveProgress[item.id] = p }
                }
                let attrs = (try? FileManager.default.attributesOfItem(atPath: dest.path)) ?? [:]
                var entry = XSSaveEntry()
                entry.id = item.id; entry.kind = "music"; entry.title = normalizedTitle(item)
                entry.fileName = dest.lastPathComponent; entry.size = (attrs[.size] as? NSNumber)?.int64Value ?? 0
                entry.url = item.url
                insertSave(entry)
                importSavedAudioToMusic(entry)
                showToast("音乐已保存并加入默认歌单")
            default:
                showToast("暂不支持保存这一项")
            }
        } catch {
            XSLog.error("保存失败：\(error.localizedDescription)")
            showToast(error.localizedDescription)
        }
    }

    private func normalizedTitle(_ item: XSMediaItem) -> String {
        if item.kind == "music" && !item.saveTitle.isEmpty { return item.saveTitle }
        return item.title.isEmpty ? "未命名作品" : item.title
    }

    private func writeLocal(data: Data, id: String, ext: String, title: String, kind: String, inPhotos: Bool) throws {
        let dest = XSPaths.savedDir.appendingPathComponent("\(id).\(ext)")
        try data.write(to: dest, options: .atomic)
        var entry = XSSaveEntry()
        entry.id = id; entry.kind = kind; entry.title = title
        entry.fileName = dest.lastPathComponent; entry.size = Int64(data.count)
        entry.url = ""
        insertSave(entry)
        showToast("已保存")
    }

    private func insertSave(_ entry: XSSaveEntry) {
        data.saves.removeAll { $0.id == entry.id }
        data.saves.insert(entry, at: 0)
        if data.saves.count > XSConstants.maxSaves { data.saves = Array(data.saves.prefix(XSConstants.maxSaves)) }
    }

    private func markInPhotos(_ id: String) {
        if let i = data.saves.firstIndex(where: { $0.id == id }) { data.saves[i].inPhotos = true }
    }

    func deleteSave(_ entry: XSSaveEntry) {
        let url = XSPaths.savedDir.appendingPathComponent(entry.fileName)
        try? FileManager.default.removeItem(at: url)
        data.saves.removeAll { $0.id == entry.id }
    }

    func saveFileURL(_ entry: XSSaveEntry) -> URL {
        XSPaths.savedDir.appendingPathComponent(entry.fileName)
    }

    // MARK: 保存记录 → 音乐库
    func importSavedAudioToMusic(_ entry: XSSaveEntry) {
        var e = XSMusicEntry()
        e.id = entry.id
        e.listId = "default"
        e.title = entry.title
        e.source = "local"
        e.path = entry.fileName
        e.name = entry.fileName
        e.addedAt = Date().timeIntervalSince1970 * 1000
        e.duration = entry.duration
        if let i = data.music.lists.firstIndex(where: { $0.id == "default" }) {
            if data.music.lists[i].songs.contains(where: { $0.id == e.id }) { return }
            e.seq = (data.music.lists[i].songs.map { $0.seq }.max() ?? 0) + 1
            data.music.lists[i].songs.append(e)
        }
    }

    // MARK: 公告
    func loadNoticesIfNeeded() async {
        if noticesLoaded { return }
        await loadNotices()
    }

    func loadNotices() async {
        let text = await XSHTTP.text(url: XSConstants.remoteBase + "/adm.json?t=\(Int(Date().timeIntervalSince1970 * 1000))", timeout: 12)
        guard let text, !text.isEmpty else { return }
        let records = XSJSONScanner.scanObjects(text)
        var list: [XSNotice] = []
        for (i, obj) in records.enumerated() {
            let title = (obj["标题"] as? String) ?? (obj["title"] as? String) ?? ""
            if title.trimmingCharacters(in: .whitespaces).isEmpty { continue }
            var n = XSNotice()
            n.title = title
            n.link = (obj["链接"] as? String) ?? (obj["link"] as? String) ?? ""
            let adValue = obj["广告"] ?? obj["ad"]
            if let s = adValue as? String { n.isAd = s.trimmingCharacters(in: .whitespaces) == "是" }
            else if let b = adValue as? Bool { n.isAd = b }
            if let order = obj["顺序"] as? Double { n.order = order }
            else if let order = obj["顺序"] as? Int { n.order = Double(order) }
            else if let order = obj["order"] as? Double { n.order = order }
            else { n.order = Double(i + 1) }
            list.append(n)
        }
        list.sort { $0.order == $1.order ? false : $0.order < $1.order }
        notices = list
        noticesLoaded = true
    }

    // MARK: 素材
    func loadMaterial(force: Bool) async {
        if materialLoading { return }
        let day = XSFormat.dateString()
        if !force && data.materialDay == day && !data.materialItems.isEmpty { return }
        materialLoading = true
        defer { materialLoading = false }
        let text = await XSHTTP.text(url: XSConstants.remoteBase + "/material.json?t=\(Int(Date().timeIntervalSince1970 * 1000))", timeout: 15)
        guard let text, !text.isEmpty else { return }
        let (items, meta) = XSMaterialParser.parse(text)
        if !items.isEmpty {
            data.materialItems = items
            data.materialMeta = meta
            data.materialDay = day
        }
    }

    func reloadMaterial() async {
        await loadMaterial(force: true)
    }

    var filteredMaterial: [XSMaterialItem] {
        var list = data.materialItems
        if materialCategory != "all" { list = list.filter { $0.type == materialCategory } }
        let q = materialQuery.trimmingCharacters(in: .whitespacesAndNewlines)
        if !q.isEmpty {
            list = list.filter { $0.title.localizedCaseInsensitiveContains(q) || $0.link.localizedCaseInsensitiveContains(q) }
        }
        switch materialTab {
        case "featured":
            let f = list.filter { $0.featured }
            if !f.isEmpty { return f }
        case "latest":
            return list.sorted { $0.order > $1.order }
        default: break
        }
        return list
    }

    // MARK: 缓存 / 清理
    func cacheSize() -> Int64 {
        let fm = FileManager.default
        var total: Int64 = 0
        for dir in [XSPaths.cacheDir, XSPaths.tmpDir] {
            if let e = fm.enumerator(at: dir, includingPropertiesForKeys: [.fileSizeKey]) {
                for case let url as URL in e {
                    total += Int64((try? url.resourceValues(forKeys: [.fileSizeKey]).fileSize) ?? 0)
                }
            }
        }
        return total
    }

    func clearCache() {
        let fm = FileManager.default
        if let e = fm.enumerator(at: XSPaths.cacheDir, includingPropertiesForKeys: nil) {
            for case let url as URL in e { try? fm.removeItem(at: url) }
        }
        try? fm.createDirectory(at: XSPaths.tmpDir, withIntermediateDirectories: true)
        showToast("缓存已清理")
    }

    func clearRecords() {
        data.records.removeAll()
        showToast("解析记录已清空")
    }
}

// MARK: - 多 JSON 对象扫描（adm.json / material.json 为逐行对象）

enum XSJSONScanner {
    private static func decodeObject(_ slice: String) -> Any? {
        guard let data = slice.data(using: .utf8) else { return nil }
        return try? JSONSerialization.jsonObject(with: data, options: [.fragmentsAllowed])
    }

    static func scanObjects(_ source: String) -> [[String: Any]] {
        if let whole = decodeObject(source) {
            if let one = whole as? [String: Any] { return [one] }
            if let arr = whole as? [Any] {
                return arr.compactMap { $0 as? [String: Any] }
            }
        }
        var out: [[String: Any]] = []
        let chars = Array(source)
        var depth = 0
        var inString = false
        var escaping = false
        var start = -1
        for (i, ch) in chars.enumerated() {
            if inString {
                if escaping { escaping = false }
                else if ch == "\\" { escaping = true }
                else if ch == "\"" { inString = false }
                continue
            }
            if ch == "\"" { inString = true; continue }
            if ch == "{" || ch == "[" {
                if depth == 0 { start = i }
                depth += 1
            } else if ch == "}" || ch == "]" {
                depth -= 1
                if depth == 0 && start >= 0 {
                    let slice = String(chars[start...i])
                    if let item = decodeObject(slice) {
                        if let arr = item as? [Any] { out.append(contentsOf: arr.compactMap { $0 as? [String: Any] }) }
                        else if let obj = item as? [String: Any] { out.append(obj) }
                    }
                    start = -1
                }
                if depth < 0 { depth = 0 }
            }
        }
        return out
    }
}

enum XSMaterialParser {
    private static func str(_ any: Any?) -> String {
        if let s = any as? String { return s.trimmingCharacters(in: .whitespacesAndNewlines) }
        if let n = any as? NSNumber { return n.stringValue }
        return ""
    }

    private static func pick(_ obj: [String: Any], _ keys: [String]) -> String {
        for k in keys {
            let v = str(obj[k])
            if !v.isEmpty { return v }
        }
        return ""
    }

    static func parse(_ source: String) -> (items: [XSMaterialItem], meta: [String: String]) {
        let records = XSJSONScanner.scanObjects(source)
        var rootArray: [Any]?
        var rootDict: [String: Any]?
        if let whole = try? JSONSerialization.jsonObject(with: Data(source.utf8), options: [.fragmentsAllowed]) {
            if let arr = whole as? [Any] { rootArray = arr }
            else if let d = whole as? [String: Any] { rootDict = d }
        }
        var rawItems: [[String: Any]] = []
        var rawMeta: [String: Any] = [:]
        if let d = rootDict {
            if let arr = d["素材"] as? [Any] ?? d["material"] as? [Any] ?? d["items"] as? [Any] ?? d["list"] as? [Any] {
                rawItems = arr.compactMap { $0 as? [String: Any] }
            } else {
                rawItems = records.filter { obj in
                    let t = pick(obj, ["标题", "title", "名称", "name"])
                    return !t.isEmpty
                }
            }
            if rawMeta.isEmpty {
                rawMeta = d["meta"] as? [String: Any] ?? d
            }
        } else if let arr = rootArray {
            rawItems = arr.compactMap { $0 as? [String: Any] }
        } else {
            rawItems = records.filter { obj in
                let t = pick(obj, ["标题", "title", "名称", "name"])
                return !t.isEmpty
            }
        }

        var items: [XSMaterialItem] = []
        for (index, obj) in rawItems.enumerated() {
            let title = pick(obj, ["标题", "title", "名称", "name"])
            if title.isEmpty { continue }
            var it = XSMaterialItem()
            it.id = "material-\(index)-\(title.hashValue)"
            it.title = title
            it.link = pick(obj, ["链接", "link", "url", "地址"])
            it.preview = pick(obj, ["预览图", "preview", "previewUrl", "cover", "封面", "图片", "thumbnail"])
            let rawType = pick(obj, ["类型", "type", "category", "标签", "tag"]).lowercased()
            if rawType.contains("实况") || rawType.contains("live") { it.type = "live" }
            else if rawType.contains("视频") || rawType.contains("video") { it.type = "video" }
            else if rawType.contains("图") || rawType.contains("image") || rawType.contains("photo") { it.type = "image" }
            else { it.type = "other" }
            let f = pick(obj, ["精选", "featured", "isFeatured"]).lowercased()
            it.featured = ["是", "1", "true", "yes", "y"].contains(f) || (obj["featured"] as? Bool == true)
            it.avatar = pick(obj, ["头像", "avatar", "avatarUrl"])
            it.nickname = pick(obj, ["昵称", "nickname", "author", "作者"])
            let orderValue = obj["顺序"] ?? obj["order"] ?? obj["sort"] ?? obj["index"]
            if let n = orderValue as? NSNumber { it.order = n.doubleValue }
            else if let s = orderValue as? String, let n = Double(s) { it.order = n }
            else { it.order = Double(index + 1) }
            items.append(it)
        }
        var meta: [String: String] = [:]
        meta["avatar"] = pick(rawMeta, ["头像", "avatar", "avatarUrl"])
        meta["heading"] = pick(rawMeta, ["主标题", "heading", "mainTitle"])
        meta["subheading"] = pick(rawMeta, ["副标题", "subheading", "subtitle"])
        if meta["heading"]?.isEmpty ?? true {
            if let first = items.first, !first.heading.isEmpty { meta["heading"] = first.heading }
        }
        if meta["heading"]?.isEmpty ?? true { meta["heading"] = "热门素材" }
        return (items, meta)
    }
}
