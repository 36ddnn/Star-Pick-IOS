import Foundation
import Observation

struct XSLogEntry: Identifiable, Codable, Hashable {
    let id: String
    let date: Date
    let text: String
}

/// 运行日志：内存环形缓冲 + 落盘 Documents/xingshi-log.txt（最多 600 行），用于设置页日志与排查问题。
@Observable
final class XSLogStore {
    private(set) var entries: [XSLogEntry] = []
    private let maxEntries = 600
    private let fileURL: URL
    private let queue = DispatchQueue(label: "com.xingshiqutu.log", qos: .utility)

    init() {
        let dir = XSPaths.documents
        fileURL = dir.appendingPathComponent("xingshi-log.txt")
        load()
    }

    private func load() {
        guard let text = try? String(contentsOf: fileURL, encoding: .utf8) else { return }
        let lines = text.split(separator: "\n", omittingEmptySubsequences: true)
        entries = lines.suffix(maxEntries).map { XSLogEntry(id: UUID().uuidString, date: Date(), text: String($0)) }
    }

    func log(_ message: String, level: String = "INFO") {
        let line = "[\(Self.timestamp())] [\(level)] \(message)"
        onMain {
            self.entries.append(XSLogEntry(id: UUID().uuidString, date: Date(), text: line))
            if self.entries.count > self.maxEntries {
                self.entries.removeFirst(self.entries.count - self.maxEntries)
            }
        }
        let url = fileURL
        queue.async {
            let line = line + "\n"
            if let handle = try? FileHandle(forWritingTo: url) {
                defer { try? handle.close() }
                _ = try? handle.seekToEnd()
                try? handle.write(contentsOf: Data(line.utf8))
            } else {
                try? FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
                try? Data(line.utf8).write(to: url, options: .atomic)
            }
        }
    }

    var text: String {
        entries.map(\.text).joined(separator: "\n")
    }

    func clear() {
        entries.removeAll()
        try? FileManager.default.removeItem(at: fileURL)
    }

    private static func timestamp() -> String {
        let f = DateFormatter()
        f.dateFormat = "MM-dd HH:mm:ss"
        return f.string(from: Date())
    }
}

/// 全局日志入口，未注入 store 时退化为 os_log（无 UI 依赖）。
enum XSLog {
    static let store: XSLogStore? = XSLogStore()

    static func info(_ message: String) {
        write("INFO", message)
    }

    static func warn(_ message: String) {
        write("WARN", message)
    }

    static func error(_ message: String) {
        write("ERROR", message)
    }

    private static func write(_ level: String, _ message: String) {
        if Thread.isMainThread {
            if let store = store { store.log(message, level: level) }
        } else {
            DispatchQueue.main.async {
                if let store = store { store.log(message, level: level) }
            }
        }
    }
}
