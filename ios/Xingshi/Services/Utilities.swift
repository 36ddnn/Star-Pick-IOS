import Foundation

// MARK: - 轻量并发工具

/// 带超时的 async 值：用于给不支持超时的系统 API（如照片写入、外部请求）加保险。
func withTimeout<T: Sendable>(_ seconds: Double, operation: @escaping @Sendable () async throws -> T) async throws -> T {
    try await withThrowingTaskGroup(of: T.self) { group in
        group.addTask { try await operation() }
        group.addTask {
            try await Task.sleep(nanoseconds: UInt64(max(0.05, seconds) * 1_000_000_000))
            throw XSError.timeout
        }
        guard let result = try await group.next() else { throw XSError.timeout }
        group.cancelAll()
        return result
    }
}

enum XSError: LocalizedError {
    case timeout
    case cancelled
    case badURL
    case network(String)
    case server(String)
    case parse(String)
    case permission(String)
    case storage(String)
    case notFound
    case unsupported(String)
    case unknown(String)

    var errorDescription: String? {
        switch self {
        case .timeout: return "操作超时，请检查网络后重试"
        case .cancelled: return "已取消"
        case .badURL: return "链接格式不正确"
        case .network(let m): return m
        case .server(let m): return m
        case .parse(let m): return m
        case .permission(let m): return m
        case .storage(let m): return m
        case .notFound: return "没有找到对应的内容"
        case .unsupported(let m): return m
        case .unknown(let m): return m
        }
    }
}

// MARK: - 文本处理

enum XSText {
    static func decodeHTMLEntities(_ input: String) -> String {
        guard input.contains("&") else { return input }
        var s = input
        let map: [(String, String)] = [
            ("&amp;", "&"), ("&lt;", "<"), ("&gt;", ">"), ("&quot;", "\""),
            ("&#39;", "'"), ("&apos;", "'"), ("&nbsp;", " "), ("&hellip;", "…"),
            ("&mdash;", "—"), ("&ndash;", "–"), ("&ldquo;", "“"), ("&rdquo;", "”"),
            ("&lsquo;", "‘"), ("&rsquo;", "’"), ("&middot;", "·"), ("&times;", "×")
        ]
        for (k, v) in map { s = s.replacingOccurrences(of: k, with: v) }
        // 数字实体
        if s.contains("&#") {
            var result = ""
            var i = s.startIndex
            while i < s.endIndex {
                if s[i] == "&", let semi = s[i...].firstIndex(of: ";"),
                   s.index(after: i) < semi, s[s.index(after: i)] == "#" {
                    let body = s[s.index(i, offsetBy: 2)..<semi]
                    let isHex = body.first == "x" || body.first == "X"
                    let digits = isHex ? String(body.dropFirst()) : String(body)
                    if let code = UInt32(digits, radix: isHex ? 16 : 10), let scalar = Unicode.Scalar(code) {
                        result.append(Character(scalar))
                        i = s.index(after: semi)
                        continue
                    }
                }
                result.append(s[i])
                i = s.index(after: i)
            }
            s = result
        }
        return s
    }

    static func cleanTitle(_ input: String) -> String {
        let s = decodeHTMLEntities(input)
            .replacingOccurrences(of: "\\s+", with: " ", options: .regularExpression)
            .trimmingCharacters(in: .whitespacesAndNewlines)
        return s.isEmpty ? "未命名" : s
    }

    static func stripTags(_ input: String) -> String {
        decodeHTMLEntities(input.replacingOccurrences(of: "<[^>]+>", with: "", options: .regularExpression))
            .trimmingCharacters(in: .whitespacesAndNewlines)
    }

    static func isVideoURL(_ url: String) -> Bool {
        let lower = url.lowercased()
        let path = lower.components(separatedBy: "?").first ?? lower
        return [".mp4", ".mov", ".m4v", ".webm", ".mkv", ".flv", ".ts", ".m3u8"].contains { path.hasSuffix($0) }
    }

    static func isImageURL(_ url: String) -> Bool {
        let lower = url.lowercased()
        let path = lower.components(separatedBy: "?").first ?? lower
        return [".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".bmp", ".avif"].contains { path.hasSuffix($0) }
    }

    static func isAudioURL(_ url: String) -> Bool {
        let lower = url.lowercased()
        let path = lower.components(separatedBy: "?").first ?? lower
        return [".mp3", ".m4a", ".aac", ".flac", ".wav", ".ogg", ".opus", ".wma", ".ape"].contains { path.hasSuffix($0) }
    }

    static func isHTTP(_ url: String) -> Bool {
        let l = url.lowercased()
        return l.hasPrefix("http://") || l.hasPrefix("https://")
    }

    /// 从文本中提取所有 http(s) 链接。
    static func links(in text: String) -> [String] {
        guard let regex = try? NSRegularExpression(pattern: "https?://[^\\s<>\"'，。；！？、）】]+", options: [.caseInsensitive]) else { return [] }
        let ns = text as NSString
        let range = NSRange(location: 0, length: ns.length)
        var out: [String] = []
        for m in regex.matches(in: text, options: [], range: range) {
            var s = ns.substring(with: m.range)
            while let last = s.last, ".,;:!?)]}".contains(last) { s.removeLast() }
            if !out.contains(s) { out.append(s) }
        }
        return out
    }

    /// 单行截断。
    static func ellipsis(_ s: String, limit: Int) -> String {
        guard s.count > limit else { return s }
        return String(s.prefix(max(1, limit - 1))) + "…"
    }

    // 简繁转换：使用 ICU 内置转写，不引入额外依赖。
    static func hans(_ input: String) -> String {
        let m = NSMutableString(string: input)
        CFStringTransform(m, nil, "Traditional-Simplified" as CFString, false)
        return m as String
    }

    static func hant(_ input: String) -> String {
        let m = NSMutableString(string: input)
        CFStringTransform(m, nil, "Simplified-Traditional" as CFString, false)
        return m as String
    }
}

// MARK: - URL / 参数

enum XSURL {
    static func queryValue(_ urlString: String, name: String) -> String? {
        guard let comps = URLComponents(string: urlString),
              let item = comps.queryItems?.first(where: { $0.name == name }) else { return nil }
        return item.value
    }

    /// 去掉查询参数后作为解析缓存 key（安卓版同款：同一视频换参数不重复解析）。
    static func cacheKey(_ url: String) -> String {
        guard var comps = URLComponents(string: url.trimmingCharacters(in: .whitespacesAndNewlines)) else { return url }
        comps.query = nil
        comps.fragment = nil
        return comps.string ?? url
    }

    static func formEncode(_ value: String) -> String {
        var allowed = CharacterSet.urlQueryAllowed
        allowed.remove(charactersIn: "&+=?")
        return value.addingPercentEncoding(withAllowedCharacters: allowed) ?? value
    }

    static func host(_ url: String) -> String {
        URLComponents(string: url)?.host ?? ""
    }
}

// MARK: - JSON 便捷解析

extension Dictionary where Key == String, Value == Any {
    func string(_ key: String) -> String {
        if let v = self[key] as? String { return v }
        if let n = self[key] as? NSNumber { return n.stringValue }
        return ""
    }

    func int(_ key: String) -> Int {
        if let n = self[key] as? NSNumber { return n.intValue }
        if let s = self[key] as? String { return Int(s) ?? 0 }
        return 0
    }

    func double(_ key: String) -> Double {
        if let n = self[key] as? NSNumber { return n.doubleValue }
        if let s = self[key] as? String { return Double(s) ?? 0 }
        return 0
    }

    func bool(_ key: String) -> Bool {
        if let b = self[key] as? Bool { return b }
        if let n = self[key] as? NSNumber { return n.intValue != 0 }
        if let s = self[key] as? String { return s == "1" || s.lowercased() == "true" }
        return false
    }

    func dict(_ key: String) -> [String: Any] {
        self[key] as? [String: Any] ?? [:]
    }

    func array(_ key: String) -> [Any] {
        self[key] as? [Any] ?? []
    }
}

extension String {
    var trimmed: String { trimmingCharacters(in: .whitespacesAndNewlines) }
    var isBlank: Bool { trimmed.isEmpty }
}

// MARK: - ISO 日期

enum XSDateParser {
    private static let isoFormatter: ISO8601DateFormatter = {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        return f
    }()
    private static let isoFormatterPlain: ISO8601DateFormatter = {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime]
        return f
    }()
    private static let plain: DateFormatter = {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.dateFormat = "yyyy-MM-dd HH:mm:ss"
        return f
    }()

    static func parse(_ s: String) -> Date? {
        if s.isEmpty { return nil }
        if let d = isoFormatter.date(from: s) { return d }
        if let d = isoFormatterPlain.date(from: s) { return d }
        if let d = plain.date(from: s) { return d }
        if let ts = Double(s) {
            return Date(timeIntervalSince1970: ts > 1e12 ? ts / 1000 : ts)
        }
        return nil
    }
}
