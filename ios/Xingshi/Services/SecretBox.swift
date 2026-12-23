import Foundation
import CryptoKit

/// 解析相关的私密配置（音乐备用源、宝贝回家、评论/字幕接口）。
/// 与安卓共用 web/assets/secrets.dat：ASCII "XSSEC1" + 12 字节 IV + AES-256-GCM 密文 + 16 字节 tag。
struct XSSecrets: Codable, Equatable {
    var wyyBackupUrl: String = ""
    var wyyBackupKey: String = ""
    var bbhjUrl: String = ""
    var bbhjKey: String = ""
    var nfUrl: String = ""
    var nfKey: String = ""
    var subtitleApi: String = ""
    /// 兼容下发的 JSON 可能是任意字段名：用字典兜底。
    var extra: [String: String] = [:]

    init() {}

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: AnyCodingKey.self)
        var dict: [String: String] = [:]
        for key in c.allKeys {
            if let s = try? c.decode(String.self, forKey: key) {
                dict[key.stringValue] = s
            }
        }
        wyyBackupUrl = dict["wyyBackupUrl"] ?? ""
        wyyBackupKey = dict["wyyBackupKey"] ?? ""
        bbhjUrl = dict["bbhjUrl"] ?? ""
        bbhjKey = dict["bbhjKey"] ?? ""
        nfUrl = dict["nfUrl"] ?? ""
        nfKey = dict["nfKey"] ?? ""
        subtitleApi = dict["subtitleApi"] ?? ""
        extra = dict.filter { !["wyyBackupUrl", "wyyBackupKey", "bbhjUrl", "bbhjKey", "nfUrl", "nfKey", "subtitleApi"].contains($0.key) }
    }

    func encode(to encoder: Encoder) throws {
        var c = encoder.container(keyedBy: AnyCodingKey.self)
        try c.encode(wyyBackupUrl, forKey: AnyCodingKey("wyyBackupUrl"))
        try c.encode(wyyBackupKey, forKey: AnyCodingKey("wyyBackupKey"))
        try c.encode(bbhjUrl, forKey: AnyCodingKey("bbhjUrl"))
        try c.encode(bbhjKey, forKey: AnyCodingKey("bbhjKey"))
        try c.encode(nfUrl, forKey: AnyCodingKey("nfUrl"))
        try c.encode(nfKey, forKey: AnyCodingKey("nfKey"))
        try c.encode(subtitleApi, forKey: AnyCodingKey("subtitleApi"))
    }
}

struct AnyCodingKey: CodingKey {
    var stringValue: String
    var intValue: Int?
    init(_ s: String) { stringValue = s; intValue = nil }
    init?(stringValue: String) { self.stringValue = stringValue; intValue = nil }
    init?(intValue: Int) { self.stringValue = "\(intValue)"; self.intValue = intValue }
}

enum XSSecretBox {
    /// 与 scripts/encrypt_secrets.mjs 相同的密钥。
    private static let keyHex = "7a993f8a97f9f31fee05db51cd0b30615a5cbca157ad0dec47f81f13ec9fd924"
    private static let magic: [UInt8] = Array("XSSEC1".utf8)

    static func load(bundle: Bundle = .main) -> XSSecrets {
        let name = "secrets"
        let ext = "dat"
        guard let url = bundle.url(forResource: name, withExtension: ext),
              let data = try? Data(contentsOf: url) else {
            return XSSecrets()
        }
        return decrypt(data) ?? XSSecrets()
    }

    static func decrypt(_ data: Data) -> XSSecrets? {
        let bytes = [UInt8](data)
        guard bytes.count > 6 + 12 + 16, Array(bytes.prefix(6)) == magic else { return nil }
        let iv = Data(bytes[6..<18])
        let body = Data(bytes[18..<(bytes.count - 16)])
        let tag = Data(bytes[(bytes.count - 16)...])
        guard let keyData = Data(hexString: keyHex), let key = try? SymmetricKey(data: keyData) else { return nil }
        do {
            let nonce = try AES.GCM.Nonce(data: iv)
            let box = try AES.GCM.SealedBox(nonce: nonce, ciphertext: body, tag: tag)
            let plain = try AES.GCM.open(box, using: key)
            return try JSONDecoder().decode(XSSecrets.self, from: plain)
        } catch {
            return nil
        }
    }
}

extension Data {
    init?(hexString: String) {
        let s = hexString.trimmingCharacters(in: .whitespacesAndNewlines)
        guard s.count % 2 == 0 else { return nil }
        var out = Data(capacity: s.count / 2)
        var idx = s.startIndex
        while idx < s.endIndex {
            let next = s.index(idx, offsetBy: 2)
            guard let b = UInt8(s[idx..<next], radix: 16) else { return nil }
            out.append(b)
            idx = next
        }
        self = out
    }
}
