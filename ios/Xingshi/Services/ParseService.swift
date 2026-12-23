import Foundation

/// 解析接口服务：账号自动注册 / 登录 / 点数查询 / 解析。
enum XSParseService {
    // MARK: 账号
    static func randomUsername() -> String {
        let letters = Array("abcdefghijkmnpqrstuvwxyz")
        let digits = Array("0123456789")
        var s = ""
        for _ in 0..<2 { s.append(letters.randomElement()!) }
        for _ in 0..<6 { s.append(digits.randomElement()!) }
        return "xs" + s
    }

    static func randomQQ() -> String {
        let length = 5 + Int.random(in: 0..<6)
        var value = String(Int.random(in: 1...9))
        for _ in 1..<length { value += String(Int.random(in: 0...9)) }
        return value
    }

    private static func formPost(_ path: String, _ fields: [String: String]) async throws -> String {
        let body = fields.map { "\(XSURL.formEncode($0.key))=\(XSURL.formEncode($0.value))" }.joined(separator: "&")
        let req = XSHTTP.makeRequest(url: XSConstants.apiBase + path, method: "POST",
                                     headers: ["X-Requested-With": "XMLHttpRequest",
                                               "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"],
                                     body: body.data(using: .utf8), timeout: 20)
        guard let r = req else { throw XSError.badURL }
        let resp = try await URLSession.shared.data(for: r)
        return String(data: resp.0, encoding: .utf8) ?? ""
    }

    private static func responseMessage(_ text: String) -> String {
        if let json = XSHTTP.decodeJSONDictionary(text) {
            let msg = json.string("msg")
            if !msg.isEmpty { return XSText.stripTags(msg) }
            let message = json.string("message")
            if !message.isEmpty { return XSText.stripTags(message) }
        }
        return XSText.stripTags(text).trimmingCharacters(in: .whitespacesAndNewlines)
    }

    static func login(username: String, password: String) async throws {
        let text = try await formPost("/user/login/checkUser", ["username": username, "password": password])
        var ok = false
        if let json = XSHTTP.decodeJSONDictionary(text) {
            ok = json.int("status") == 200 || text.contains("成功")
        }
        if !ok { ok = text.contains("登陆成功") || text.contains("登录成功") }
        if !ok { throw XSError.server(responseMessage(text).isEmpty ? "登录失败" : responseMessage(text)) }
    }

    static func register(username: String, password: String, qq: String) async throws {
        let text = try await formPost("/user/login/reg", ["username": username, "password": password, "qq": qq])
        var ok = false
        if let json = XSHTTP.decodeJSONDictionary(text) {
            ok = json.int("status") == 200 || text.contains("成功")
        }
        if !ok { ok = text.contains("注册成功") || text.contains("登陆成功") || text.contains("登录成功") }
        if !ok { throw XSError.server(responseMessage(text).isEmpty ? "注册失败" : responseMessage(text)) }
    }

    /// 从账号页 HTML 中读取 label 对应的 input value。
    private static func htmlValue(_ html: String, label: String) -> String {
        let safe = NSRegularExpression.escapedPattern(for: label)
        let patterns = [
            "<label[^>]*>\\s*\(safe)\\s*</label>[\\s\\S]{0,400}?<input[^>]*?value=[\"']([^\"']+)[\"']",
            "name=[\"']\(label.lowercased())[\"'][^>]*?value=[\"']([^\"']+)[\"']"
        ]
        for pattern in patterns {
            guard let re = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]) else { continue }
            let ns = html as NSString
            if let m = re.firstMatch(in: html, range: NSRange(location: 0, length: ns.length)), m.numberOfRanges > 1 {
                return ns.substring(with: m.range(at: 1)).replacingOccurrences(of: "&amp;", with: "&").trimmingCharacters(in: .whitespacesAndNewlines)
            }
        }
        return ""
    }

    static func fetchInformation() async throws -> (uid: String, key: String) {
        let resp = try await XSHTTP.request(url: XSConstants.apiBase + "/user/information")
        let html = XSHTTP.decodeText(resp.data, contentType: resp.contentType)
        let uid = htmlValue(html, label: "UID")
        let key = htmlValue(html, label: "KEY")
        if uid.isEmpty || key.isEmpty { throw XSError.parse("无法读取接口账号信息") }
        return (uid, key)
    }

    static func fetchPoints() async throws -> (points: Int, status: String) {
        let resp = try await XSHTTP.request(url: XSConstants.apiBase + "/user/index")
        var text = XSHTTP.decodeText(resp.data, contentType: resp.contentType)
        text = text.replacingOccurrences(of: "<script[\\s\\S]*?</script>", with: " ", options: .regularExpression)
        text = text.replacingOccurrences(of: "<style[\\s\\S]*?</style>", with: " ", options: .regularExpression)
        text = text.replacingOccurrences(of: "<[^>]+>", with: " ", options: .regularExpression)
        text = text.replacingOccurrences(of: "&nbsp;", with: " ")
        text = text.replacingOccurrences(of: "\\s+", with: " ", options: .regularExpression)
        var points = 0
        if let re = try? NSRegularExpression(pattern: "剩余点数[\\s\\S]{0,120}?(\\d+)\\s*点") {
            let ns = text as NSString
            if let m = re.firstMatch(in: text, range: NSRange(location: 0, length: ns.length)), m.numberOfRanges > 1 {
                points = Int(ns.substring(with: m.range(at: 1))) ?? 0
            }
        }
        var status = ""
        if let re = try? NSRegularExpression(pattern: "账号状态\\s*([^\\s]{2,10})") {
            let ns = text as NSString
            if let m = re.firstMatch(in: text, range: NSRange(location: 0, length: ns.length)), m.numberOfRanges > 1 {
                status = ns.substring(with: m.range(at: 1)).trimmingCharacters(in: CharacterSet(charactersIn: "：: "))
            }
        }
        return (points, status)
    }

    static func createAccount() async throws -> XSAPIAccount {
        var lastError: Error = XSError.unknown("注册接口失败")
        for attempt in 0..<4 {
            let username = randomUsername()
            let qq = randomQQ()
            let password = "11111"
            do {
                try await register(username: username, password: password, qq: qq)
                try await login(username: username, password: password)
                let info = try await fetchInformation()
                let p = try await fetchPoints()
                var account = XSAPIAccount()
                account.username = username; account.password = password; account.qq = qq
                account.uid = info.uid; account.key = info.key
                account.points = p.points; account.status = p.status
                account.checkedAt = Date().timeIntervalSince1970 * 1000
                await MainActor.run { XSLog.info("已创建解析接口账号，剩余点数 \(p.points)") }
                return account
            } catch {
                lastError = error
                try? await Task.sleep(nanoseconds: UInt64(500 + attempt * 400) * 1_000_000)
            }
        }
        throw lastError
    }

    /// 读取已有账号 → 登录刷新 → 点数不足时重新注册。返回账号。
    static func ensureAccount(existing: XSAPIAccount?, log: ((String) -> Void)? = nil) async throws -> XSAPIAccount {
        if let existing, !existing.username.isEmpty, !existing.password.isEmpty {
            do {
                try await login(username: existing.username, password: existing.password)
                let info = try await fetchInformation()
                let p = try await fetchPoints()
                var a = existing
                a.uid = info.uid; a.key = info.key; a.points = p.points; a.status = p.status
                a.checkedAt = Date().timeIntervalSince1970 * 1000
                if a.points > 1 { return a }
            } catch {
                log?("账号登录失败，尝试重新注册")
            }
        }
        return try await createAccount()
    }

    // MARK: 解析
    /// 调用接口，返回 data 字典。
    static func parse(url: String, account: XSAPIAccount) async throws -> [String: Any] {
        guard !account.uid.isEmpty, !account.key.isEmpty else { throw XSError.server("解析接口未就绪") }
        var comps = URLComponents(string: XSConstants.apiBase + "/home/api")
        comps?.queryItems = [
            URLQueryItem(name: "type", value: "dsp"),
            URLQueryItem(name: "uid", value: account.uid),
            URLQueryItem(name: "key", value: account.key),
            URLQueryItem(name: "url", value: url)
        ]
        guard let endpoint = comps?.url?.absoluteString else { throw XSError.badURL }
        let parseTimeout = 10.0 + Double(Int.random(in: 0...3))
        let response = try await withTimeout(parseTimeout + 2) {
            try await XSHTTP.request(url: endpoint, timeout: parseTimeout)
        }
        let text = XSHTTP.decodeText(response.data, contentType: response.contentType)
        guard let json = XSHTTP.decodeJSONDictionary(text) else { throw XSError.parse("接口返回异常，请稍后重试") }
        guard json.int("code") == 200 else { throw XSError.server(json.string("msg").isEmpty ? "解析失败" : json.string("msg")) }
        return json.dict("data")
    }

    // MARK: 媒体模型转换（对齐 web/js/app.js mediaItemsFrom / buildParsedResult）
    private static func mediaUrl(_ raw: String) -> String {
        var s = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        if s.hasPrefix("//") { s = "https:" + s }
        if s.hasPrefix("http://") { s = "https://" + s.dropFirst(7) }
        return s
    }

    private static func pickUrl(_ dict: [String: Any], keys: [String]) -> String {
        for key in keys {
            if let s = dict[key] as? String, !s.trimmingCharacters(in: .whitespaces).isEmpty { return s }
            if let d = dict[key] as? [String: Any] {
                let nested = pickUrl(d, keys: ["url", "video", "src", "image", "cover"])
                if !nested.isEmpty { return nested }
            }
        }
        return ""
    }

    private static func stringOrEmpty(_ v: Any?) -> String {
        if let s = v as? String { return s }
        if let n = v as? NSNumber { return n.stringValue }
        return ""
    }

    /// 把接口 data 转成结果项（保留全部类型）。
    static func buildResult(data: [String: Any], url: String, parseMusic: Bool) throws -> XSParsedResult {
        let title = { () -> String in
            let t = stringOrEmpty(data["title"]).trimmingCharacters(in: .whitespacesAndNewlines)
            return t.isEmpty ? "未命名作品" : t
        }()
        var cover = mediaUrl(stringOrEmpty(data["cover"]))
        var items: [XSMediaItem] = []

        // 实况照片
        if let lives = data["live_photo"] as? [Any] {
            for (i, live) in lives.enumerated() {
                var videoUrl = ""
                var liveCover = cover
                var duration: Double = 0
                if let s = live as? String {
                    videoUrl = s
                } else if let d = live as? [String: Any] {
                    videoUrl = pickUrl(d, keys: ["video", "url", "video_url", "src", "play"])
                    let c = mediaUrl(pickUrl(d, keys: ["cover", "image", "img", "poster"]))
                    if !c.isEmpty { liveCover = c }
                    duration = (d["duration"] as? Double) ?? Double(d.int("duration"))
                }
                videoUrl = mediaUrl(videoUrl)
                if !videoUrl.isEmpty {
                    var item = XSMediaItem()
                    item.kind = "live"; item.url = videoUrl; item.cover = liveCover
                    item.title = title; item.index = i + 1; item.duration = duration
                    items.append(item)
                }
            }
        }

        var video = ""
        if let s = data["video"] as? String { video = s }
        else if let d = data["video"] as? [String: Any] { video = pickUrl(d, keys: ["url", "video", "src"]) }
        video = mediaUrl(video)
        if !video.isEmpty && !items.contains(where: { $0.url == video }) {
            var item = XSMediaItem()
            item.kind = "video"; item.url = video; item.cover = cover; item.title = title; item.index = 1
            items.append(item)
        }

        // 图片
        if let images = data["images"] as? [Any] {
            for (i, image) in images.enumerated() {
                var imageUrl = ""
                if let s = image as? String { imageUrl = s }
                else if let d = image as? [String: Any] { imageUrl = pickUrl(d, keys: ["url", "image", "img", "src", "cover"]) }
                imageUrl = mediaUrl(imageUrl)
                if !imageUrl.isEmpty {
                    var item = XSMediaItem()
                    item.kind = "image"; item.url = imageUrl; item.cover = imageUrl; item.title = title; item.index = i + 1
                    items.append(item)
                }
            }
        }

        if items.isEmpty && !cover.isEmpty {
            var item = XSMediaItem()
            item.kind = "cover"; item.url = cover; item.cover = cover; item.title = title; item.index = 1
            items.append(item)
        }

        // 背景音乐
        if parseMusic {
            var music: [String: Any]?
            if let arr = data["music"] as? [Any] { music = arr.first as? [String: Any] }
            else if let d = data["music"] as? [String: Any] { music = d }
            var musicUrl = ""
            var mTitle = ""; var mArtist = ""; var mCover = ""
            if let s = data["music"] as? String { musicUrl = s }
            else if let m = music {
                musicUrl = pickUrl(m, keys: ["url", "music", "src", "audio", "play", "play_url"])
                mTitle = stringOrEmpty(m["title"]).isEmpty ? stringOrEmpty(m["name"]) : stringOrEmpty(m["title"])
                if mTitle.isEmpty { mTitle = stringOrEmpty(m["song"]) }
                mArtist = stringOrEmpty(m["author"]).isEmpty ? stringOrEmpty(m["artist"]) : stringOrEmpty(m["author"])
                if mArtist.isEmpty { mArtist = stringOrEmpty(m["singer"]) }
                mCover = mediaUrl(pickUrl(m, keys: ["cover", "image", "img", "poster"]))
            }
            musicUrl = mediaUrl(musicUrl)
            var fromVideo = false
            if musicUrl.isEmpty && !video.isEmpty {
                musicUrl = video; fromVideo = true; mTitle = ""; mArtist = ""; mCover = cover
            }
            if !musicUrl.isEmpty && !items.contains(where: { $0.kind == "music" && $0.url == musicUrl }) {
                var item = XSMediaItem()
                item.kind = "music"; item.url = musicUrl; item.cover = mCover.isEmpty ? cover : mCover
                item.title = mTitle.isEmpty ? "背景音乐" : mTitle
                item.artist = mArtist; item.index = 1; item.fromVideo = fromVideo
                item.saveTitle = title
                items.append(item)
            }
        }

        var result = XSParsedResult()
        result.title = title
        result.url = url
        result.at = Date().timeIntervalSince1970 * 1000
        result.cover = cover
        result.allItems = items
        // 实况优先：有实况只显示实况 + 音乐
        let hasLive = items.contains { $0.kind == "live" }
        if hasLive {
            result.items = items.filter { $0.kind == "live" || $0.kind == "music" }
        } else {
            result.items = items
        }
        if !cover.isEmpty && !result.allItems.contains(where: { $0.url == cover }) {
            var c = XSMediaItem()
            c.kind = "cover"; c.url = cover; c.cover = cover; c.title = title; c.index = 1
            result.allItems.append(c)
        }
        if result.items.isEmpty { throw XSError.parse("未获取到可展示的内容") }
        return result
    }
}
