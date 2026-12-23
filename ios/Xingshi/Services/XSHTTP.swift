import Foundation

struct XSHTTPResponse: @unchecked Sendable {
    let data: Data
    let response: HTTPURLResponse
    let text: String

    var status: Int { response.statusCode }
    var ok: Bool { (200..<400).contains(status) }
    var contentType: String? { response.value(forHTTPHeaderField: "Content-Type") }
}

enum XSHTTP {
    static let userAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"

    static func makeRequest(url: String, method: String = "GET", headers: [String: String] = [:], body: Data? = nil, timeout: Double = 20) -> URLRequest? {
        guard let u = URL(string: url) else { return nil }
        var req = URLRequest(url: u, timeoutInterval: timeout)
        req.httpMethod = method
        req.httpBody = body
        var allHeaders: [String: String] = [
            "User-Agent": userAgent,
            "Accept-Language": "zh-CN,zh;q=0.9",
            "Referer": "https://www.videoparse.cn/"
        ]
        for (k, v) in headers { allHeaders[k] = v }
        for (k, v) in allHeaders { req.setValue(v, forHTTPHeaderField: k) }
        return req
    }

    static func request(url: String, method: String = "GET", headers: [String: String] = [:], body: Data? = nil, timeout: Double = 20) async throws -> XSHTTPResponse {
        guard let req = makeRequest(url: url, method: method, headers: headers, body: body, timeout: timeout) else {
            throw XSError.badURL
        }
        let data: Data
        let response: URLResponse
        do {
            (data, response) = try await URLSession.shared.data(for: req)
        } catch let e as URLError {
            if e.code == .cancelled { throw XSError.cancelled }
            if e.code == .timedOut { throw XSError.timeout }
            throw XSError.network("网络请求失败：\(e.localizedDescription)")
        }
        guard let http = response as? HTTPURLResponse else {
            throw XSError.network("服务器没有返回有效响应")
        }
        let text = decodeText(data, contentType: http.value(forHTTPHeaderField: "Content-Type"))
        return XSHTTPResponse(data: data, response: http, text: text)
    }

    /// GET 一个文本（用于远端 latest.json / 公告）。
    static func text(url: String, headers: [String: String] = [:], timeout: Double = 12) async -> String? {
        guard let r = try? await request(url: url, headers: headers, timeout: timeout), r.ok else { return nil }
        return r.text
    }

    static func jsonObject(url: String, headers: [String: String] = [:], timeout: Double = 12) async -> [String: Any]? {
        guard let s = await text(url: url, headers: headers, timeout: timeout) else { return nil }
        return decodeJSONDictionary(s)
    }

    /// 解析字典或数组——不同接口有时返回 `{}` 有时 `[]`，统一成 Any。
    static func decodeJSON(_ data: Data) -> Any? {
        try? JSONSerialization.jsonObject(with: data, options: [.fragmentsAllowed])
    }

    static func decodeJSONDictionary(_ s: String) -> [String: Any]? {
        guard let d = s.data(using: .utf8) else { return nil }
        if let obj = try? JSONSerialization.jsonObject(with: d) as? [String: Any] { return obj }
        return nil
    }

    static func decodeText(_ data: Data, contentType: String? = nil) -> String {
        if let s = String(data: data, encoding: .utf8) { return s }
        let gb = CFStringConvertEncodingToNSStringEncoding(CFStringEncoding(CFStringEncodings.GB_18030_2000.rawValue))
        if let s = String(data: data, encoding: String.Encoding(rawValue: gb)) { return s }
        return String(decoding: data, as: UTF8.self)
    }

    /// GET 二进制（图片/封面），带超时。
    static func data(url: String, headers: [String: String] = [:], timeout: Double = 20) async throws -> Data {
        let r = try await request(url: url, headers: headers, timeout: timeout)
        guard r.ok else { throw XSError.server("服务器返回 \(r.status)") }
        return r.data
    }

    /// 流式下载到指定文件，回调 (已下载字节, 总字节，未知时为 -1)。
    static func download(url: String, to destination: URL, headers: [String: String] = [:], timeout: Double = 300, onProgress: (@Sendable (Int64, Int64) -> Void)? = nil) async throws {
        guard let req = makeRequest(url: url, headers: headers, timeout: timeout) else { throw XSError.badURL }
        let fm = FileManager.default
        try? fm.removeItem(at: destination)
        fm.createFile(atPath: destination.path, contents: nil)
        guard let handle = try? FileHandle(forWritingTo: destination) else {
            throw XSError.storage("无法创建下载文件")
        }
        defer { try? handle.close() }
        let (bytes, response) = try await URLSession.shared.bytes(for: req)
        guard let http = response as? HTTPURLResponse else { throw XSError.network("服务器没有返回有效响应") }
        guard (200..<300).contains(http.statusCode) else {
            throw XSError.server("下载失败：服务器返回 \(http.statusCode)")
        }
        let total = max(Int64(http.expectedContentLength), -1)
        var received: Int64 = 0
        var buffer = Data()
        buffer.reserveCapacity(64 * 1024)
        var lastReport: Int64 = 0
        for try await byte in bytes {
            buffer.append(byte)
            if buffer.count >= 64 * 1024 {
                try handle.write(contentsOf: buffer)
                received += Int64(buffer.count)
                buffer.removeAll(keepingCapacity: true)
                if received - lastReport >= 256 * 1024 || received == total {
                    onProgress?(received, total)
                    lastReport = received
                }
            }
        }
        if !buffer.isEmpty {
            try handle.write(contentsOf: buffer)
            received += Int64(buffer.count)
        }
        try handle.synchronize()
        onProgress?(received, total)
    }
}

/// 把回调安全地切回主线程。
@inline(__always)
func onMain(_ work: @escaping @Sendable () -> Void) {
    if Thread.isMainThread { work() } else { DispatchQueue.main.async(execute: work) }
}

@inline(__always)
func onMainAsync(_ work: @escaping @Sendable () async -> Void) {
    await MainActor.run { Task { await work() } }
}
