import Foundation

// MARK: - 应用数据（全部 Codable，写 Documents/xingshi-data.json）

struct XSMusicOnline: Codable, Hashable {
    var platform: String = "wy"          // kw / kg / wy / tx / mg
    var songId: String = ""
    var songmid: String = ""
    var albumMid: String = ""
    var name: String = ""
    var artist: String = ""
    var album: String = ""
    var duration: Double = 0
    var coverRemote: String = ""
    var lyricUrl: String = ""
}

struct XSMusicEntry: Codable, Identifiable, Hashable {
    var id: String = UUID().uuidString
    var listId: String = "default"
    var seq: Int = 0
    var title: String = ""
    var artist: String = ""
    var coverRemote: String = ""
    var coverData: String = ""          // dataURL 或本地文件名
    var online: XSMusicOnline?
    var source: String = "url"          // local / url
    var path: String = ""               // 本地音频文件名（Saved/ 下）
    var src: String = ""                // 远程直链
    var name: String = ""
    var quality: String = ""
    var fav: Bool = false
    var plays: Int = 0
    var lyrics: String = ""
    var lyricsTrans: String = ""
    var duration: Double = 0
    var lyricOffset: Double = 0
    var video: Bool = false
    var addedAt: Double = 0
    var coverLocked: Bool = false
    var missing: Bool = false

    var displayArtist: String { artist.isEmpty ? "未知歌手" : artist }

    enum CodingKeys: String, CodingKey {
        case id, listId, seq, title, artist, coverRemote, coverData, online, source, path, src, name, quality, fav, plays, lyrics, lyricsTrans, duration, lyricOffset, video, addedAt, coverLocked, missing
    }

    init() {}

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        id = c.xs(.id) ?? UUID().uuidString
        listId = c.xs(.listId) ?? "default"
        seq = c.xs(.seq) ?? 0
        title = c.xs(.title) ?? ""
        artist = c.xs(.artist) ?? ""
        coverRemote = c.xs(.coverRemote) ?? ""
        coverData = c.xs(.coverData) ?? ""
        online = try? c.decodeIfPresent(XSMusicOnline.self, forKey: .online)
        source = c.xs(.source) ?? "url"
        path = c.xs(.path) ?? ""
        src = c.xs(.src) ?? ""
        name = c.xs(.name) ?? ""
        quality = c.xs(.quality) ?? ""
        fav = c.xs(.fav) ?? false
        plays = c.xs(.plays) ?? 0
        lyrics = c.xs(.lyrics) ?? ""
        lyricsTrans = c.xs(.lyricsTrans) ?? ""
        duration = c.xs(.duration) ?? 0
        lyricOffset = c.xs(.lyricOffset) ?? 0
        video = c.xs(.video) ?? false
        addedAt = c.xs(.addedAt) ?? 0
        coverLocked = c.xs(.coverLocked) ?? false
        missing = c.xs(.missing) ?? false
    }
}

struct XSMusicList: Codable, Identifiable, Hashable {
    var id: String = UUID().uuidString
    var name: String = "默认歌单"
    var intro: String = ""
    var coverData: String = ""
    var createdAt: Double = Date().timeIntervalSince1970 * 1000
    var sort: String = ""               // "" / manual / title / artist / duration
    var sortDir: String = "asc"
    var songs: [XSMusicEntry] = []

    enum CodingKeys: String, CodingKey { case id, name, intro, coverData, createdAt, sort, sortDir, songs }

    init() {}
    init(id: String, name: String, intro: String = "") {
        self.id = id; self.name = name; self.intro = intro
        self.createdAt = Date().timeIntervalSince1970 * 1000
    }
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        id = c.xs(.id) ?? UUID().uuidString
        name = c.xs(.name) ?? "歌单"
        intro = c.xs(.intro) ?? ""
        coverData = c.xs(.coverData) ?? ""
        createdAt = c.xs(.createdAt) ?? 0
        sort = c.xs(.sort) ?? ""
        sortDir = c.xs(.sortDir) ?? "asc"
        songs = (try? c.decodeIfPresent([XSMusicEntry].self, forKey: .songs)) ?? []
    }
}

struct XSMusicData: Codable {
    var lists: [XSMusicList] = [XSMusicList(id: "default", name: "默认歌单")]
    var currentId: String? = nil
    var currentListId: String? = nil
    var mode: String = "list"            // list / single / shuffle / order
    var volume: Double = 70
    var recentIds: [String] = []
    var crossfade: Double = 0
    var spectrumStyle: String = "wave"
    var spectrumOn: Bool = true
    var volumeGain: Int = 100
    var loudnessNorm: Bool = true
    var coverPulse: Bool = false
    var coverStyle: String = "square"
    var cacheLimitCount: Int = 200
    var cacheLimitGB: Double = 2.0

    enum CodingKeys: String, CodingKey {
        case lists, currentId, currentListId, mode, volume, recentIds, crossfade, spectrumStyle, spectrumOn, volumeGain, loudnessNorm, coverPulse, coverStyle, cacheLimitCount, cacheLimitGB
    }
    init() {}
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        lists = (try? c.decodeIfPresent([XSMusicList].self, forKey: .lists)) ?? [XSMusicList(id: "default", name: "默认歌单")]
        if lists.isEmpty { lists = [XSMusicList(id: "default", name: "默认歌单")] }
        currentId = c.xs(.currentId)
        currentListId = c.xs(.currentListId)
        mode = c.xs(.mode) ?? "list"
        volume = c.xs(.volume) ?? 70
        recentIds = (try? c.decodeIfPresent([String].self, forKey: .recentIds)) ?? []
        crossfade = c.xs(.crossfade) ?? 0
        spectrumStyle = c.xs(.spectrumStyle) ?? "wave"
        spectrumOn = c.xs(.spectrumOn) ?? true
        volumeGain = c.xs(.volumeGain) ?? 100
        loudnessNorm = c.xs(.loudnessNorm) ?? true
        coverPulse = c.xs(.coverPulse) ?? false
        coverStyle = c.xs(.coverStyle) ?? "square"
        cacheLimitCount = c.xs(.cacheLimitCount) ?? 200
        cacheLimitGB = c.xs(.cacheLimitGB) ?? 2.0
    }
}

struct XSAPIAccount: Codable {
    var username: String = ""
    var password: String = ""
    var qq: String = ""
    var uid: String = ""
    var key: String = ""
    var points: Int = 0
    var status: String = ""
    var checkedAt: Double = 0
}

struct XSProfile: Codable {
    var name: String = "优质用户"
    var signature: String = "这是奶蛙， 你个假粉丝。"
    var avatarData: String = ""

    enum CodingKeys: String, CodingKey { case name, signature, avatarData }
    init() {}
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        name = c.xs(.name) ?? "优质用户"
        signature = c.xs(.signature) ?? ""
        avatarData = c.xs(.avatarData) ?? ""
    }
}

struct XSSettings: Codable {
    var parseEnabled = true
    var savesEnabled = true
    var musicEnabled = true
    var materialEnabled = true
    var onlineSearch = false
    var onlineSearchAgreedAt: Double = 0
    var materialMerge = false
    var homeMaterialSearch = false
    var musicTranscode = true
    var musicKeepParams = false
    var musicFormat = "mp3"
    var musicSampleRate = 0
    var musicBitDepth = 16
    var musicBitrate = 320
    var parseMusic = true
    var lazyLoad = true
    var liveSave = true
    var liveProtocol = "auto"
    var themeColor = "glass"
    var themeMode = "system"
    var homeLogo = true
    var homeLogoPos = "tl"
    var homeLogoSize = "md"
    var lyricSize: Double = 1.0
    var lyricFamily = "sans"
    var lyricColor = "#FFFFFF"
    var lyricAlign = "left"
    var lyricBlur = false
    var lyricPlayMode = "scroll"
    var lyricBilingual = "orig"

    enum CodingKeys: String, CodingKey {
        case parseEnabled, savesEnabled, musicEnabled, materialEnabled, onlineSearch, onlineSearchAgreedAt
        case materialMerge, homeMaterialSearch, musicTranscode, musicKeepParams, musicFormat, musicSampleRate
        case musicBitDepth, musicBitrate, parseMusic, lazyLoad, liveSave, liveProtocol
        case themeColor, themeMode, homeLogo, homeLogoPos, homeLogoSize
        case lyricSize, lyricFamily, lyricColor, lyricAlign, lyricBlur, lyricPlayMode, lyricBilingual
    }

    init() {}

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        let d = XSSettings()
        parseEnabled = c.xs(.parseEnabled) ?? d.parseEnabled
        savesEnabled = c.xs(.savesEnabled) ?? d.savesEnabled
        musicEnabled = c.xs(.musicEnabled) ?? d.musicEnabled
        materialEnabled = c.xs(.materialEnabled) ?? d.materialEnabled
        onlineSearch = c.xs(.onlineSearch) ?? d.onlineSearch
        onlineSearchAgreedAt = c.xs(.onlineSearchAgreedAt) ?? 0
        materialMerge = c.xs(.materialMerge) ?? d.materialMerge
        homeMaterialSearch = c.xs(.homeMaterialSearch) ?? d.homeMaterialSearch
        musicTranscode = c.xs(.musicTranscode) ?? d.musicTranscode
        musicKeepParams = c.xs(.musicKeepParams) ?? d.musicKeepParams
        musicFormat = c.xs(.musicFormat) ?? d.musicFormat
        musicSampleRate = c.xs(.musicSampleRate) ?? d.musicSampleRate
        musicBitDepth = c.xs(.musicBitDepth) ?? d.musicBitDepth
        musicBitrate = c.xs(.musicBitrate) ?? d.musicBitrate
        parseMusic = c.xs(.parseMusic) ?? d.parseMusic
        lazyLoad = c.xs(.lazyLoad) ?? d.lazyLoad
        liveSave = c.xs(.liveSave) ?? d.liveSave
        liveProtocol = c.xs(.liveProtocol) ?? d.liveProtocol
        themeColor = c.xs(.themeColor) ?? d.themeColor
        themeMode = c.xs(.themeMode) ?? d.themeMode
        homeLogo = c.xs(.homeLogo) ?? d.homeLogo
        homeLogoPos = c.xs(.homeLogoPos) ?? d.homeLogoPos
        homeLogoSize = c.xs(.homeLogoSize) ?? d.homeLogoSize
        lyricSize = c.xs(.lyricSize) ?? d.lyricSize
        lyricFamily = c.xs(.lyricFamily) ?? d.lyricFamily
        lyricColor = c.xs(.lyricColor) ?? d.lyricColor
        lyricAlign = c.xs(.lyricAlign) ?? d.lyricAlign
        lyricBlur = c.xs(.lyricBlur) ?? d.lyricBlur
        lyricPlayMode = c.xs(.lyricPlayMode) ?? d.lyricPlayMode
        lyricBilingual = c.xs(.lyricBilingual) ?? d.lyricBilingual
    }
}

struct XSSaveEntry: Codable, Identifiable, Hashable {
    var id: String = UUID().uuidString
    var kind: String = "image"       // image / video / live / music
    var title: String = ""
    var savedAt: Double = Date().timeIntervalSince1970 * 1000
    var fileName: String = ""
    var size: Int64 = 0
    var duration: Double = 0
    var inPhotos: Bool = false
    var url: String = ""
}

struct XSRecord: Codable, Identifiable, Hashable {
    var id: String = UUID().uuidString
    var url: String = ""
    var title: String = ""
    var kind: String = ""
    var at: Double = Date().timeIntervalSince1970 * 1000
    var count: Int = 0
}

struct XSMediaItem: Codable, Hashable, Identifiable {
    var id: String = UUID().uuidString
    var kind: String = "image"       // live / video / image / cover / music
    var url: String = ""
    var cover: String = ""
    var title: String = ""
    var index: Int = 1
    var duration: Double = 0
    var artist: String = ""
    var fromVideo: Bool = false
    var saveTitle: String = ""
}

struct XSParsedResult: Codable, Hashable {
    var title: String = ""
    var url: String = ""
    var at: Double = Date().timeIntervalSince1970 * 1000
    var items: [XSMediaItem] = []
    var allItems: [XSMediaItem] = []
    var cover: String = ""
}

struct XSNotice: Codable, Hashable, Identifiable {
    var id: String = UUID().uuidString
    var title: String = ""
    var link: String = ""
    var isAd: Bool = false
    var order: Double = 0
}

struct XSMaterialItem: Codable, Hashable, Identifiable {
    var id: String = UUID().uuidString
    var title: String = ""
    var link: String = ""
    var preview: String = ""
    var type: String = ""       // live / multi-live / video / image / other
    var featured: Bool = false
    var avatar: String = ""
    var nickname: String = ""
    var heading: String = ""
    var subheading: String = ""
    var order: Double = 0
}

struct XSChangelogItem: Identifiable {
    let id = UUID()
    let version: String
    let notes: [String]
}

struct XSAppData: Codable {
    var settings: XSSettings = XSSettings()
    var profile: XSProfile = XSProfile()
    var saves: [XSSaveEntry] = []
    var records: [XSRecord] = []
    var music: XSMusicData = XSMusicData()
    var api: XSAPIAccount?
    var materialDay: String = ""
    var materialItems: [XSMaterialItem] = []
    var materialMeta: [String: String] = [:]

    enum CodingKeys: String, CodingKey {
        case settings, profile, saves, records, music, api, materialDay, materialItems, materialMeta
    }

    init() {}

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        settings = (try? c.decodeIfPresent(XSSettings.self, forKey: .settings)) ?? XSSettings()
        profile = (try? c.decodeIfPresent(XSProfile.self, forKey: .profile)) ?? XSProfile()
        saves = (try? c.decodeIfPresent([XSSaveEntry].self, forKey: .saves)) ?? []
        records = (try? c.decodeIfPresent([XSRecord].self, forKey: .records)) ?? []
        music = (try? c.decodeIfPresent(XSMusicData.self, forKey: .music)) ?? XSMusicData()
        api = try? c.decodeIfPresent(XSAPIAccount.self, forKey: .api)
        materialDay = c.xs(.materialDay) ?? ""
        materialItems = (try? c.decodeIfPresent([XSMaterialItem].self, forKey: .materialItems)) ?? []
        materialMeta = (try? c.decodeIfPresent([String: String].self, forKey: .materialMeta)) ?? [:]
    }
}

enum XSConstants {
    static let appVersion = "1.4.7"
    static let appVersionCode = 393
    static let buildNumber = "20261223"
    static let apiBase = "https://api.videoparse.cn"
    static let remoteBase = "https://gitee.com/dingyiyun/Star-Pick/raw/master"
    static let repoPage = "https://gitee.com/dingyiyun/Star-Pick"
    static let officialAccountArticle = "https://mp.weixin.qq.com/s/1Hh4BpAZvAi34QrIqTVqaQ"
    static let shareText = "我正在使用星拾软件，推荐给你使用，打开 https://gitee.com/dingyiyun/Star-Pick 获取。"
    static let liveGuideURL = "https://pcnnn4wh1e50.feishu.cn/wiki/SPEbwzSiHiCLxJkPfMOcP4v6n3c?from=from_copylink"
    static let usageGuideURL = "https://pcnnn4wh1e50.feishu.cn/wiki/POmRwqFKyijXbbkheuyc2VuAnWd?from=from_copylink"
    static let wechatArticleURL = officialAccountArticle
    static let maxSaves = 200
    static let maxRecords = 80
    static let liveProtocols: [(key: String, name: String)] = [
        ("auto", "自动识别"), ("google", "Google 标准"), ("oppo", "OPPO / realme / 一加"),
        ("xiaomi", "小米 / Redmi / POCO"), ("samsung", "三星"), ("vivo", "vivo / iQOO"), ("huawei", "华为 / 荣耀")
    ]
    static let saveCategories: [(key: String, name: String)] = [
        ("all", "全部"), ("image", "图片"), ("video", "视频"), ("live", "动图"), ("music", "音乐")
    ]
    static let changelog: [XSChangelogItem] = [
        XSChangelogItem(version: "1.4.7", notes: ["修复了一些已知问题", "新增 iOS 原生版本，使用 SwiftUI 重写界面与系统能力"]),
        XSChangelogItem(version: "1.4.6", notes: ["修复音乐播放页开启自动隐藏底部栏后，底栏隐藏时播放控件没有随屏幕尺寸自适应的问题。"]),
        XSChangelogItem(version: "1.4.4", notes: ["新增观看广告获取解析次数功能（iOS 版取消广告，每日免费解析）。"]),
        XSChangelogItem(version: "1.4.3", notes: ["优化了音乐播放器体验。"]),
        XSChangelogItem(version: "1.4.2", notes: ["优化了一些 UI。"]),
        XSChangelogItem(version: "1.4.0", notes: ["修复歌词显示、内置浏览器与在线音乐播放问题。", "支持音乐数据包导入导出。"])
    ]
}

// MARK: - 宽松解码辅助

extension KeyedDecodingContainer {
    /// 键缺失或类型不符时返回 nil，不抛错。
    func xs<T: Decodable>(_ key: Key) -> T? {
        (try? decodeIfPresent(T.self, forKey: key)) ?? nil
    }
}
