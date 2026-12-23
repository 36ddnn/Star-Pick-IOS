import SwiftUI
import UIKit

// MARK: - 主题

enum XSThemeMode: String, Codable, CaseIterable, Identifiable {
    case system, light, dark
    var id: String { rawValue }
    var label: String {
        switch self {
        case .system: return "跟随系统"
        case .light: return "浅色"
        case .dark: return "深色"
        }
    }
}

/// 十套强调色：light 用于浅色模式，dark 用于深色模式，swatch 用于设置页色块。
struct XSAccentOption: Identifiable, Equatable {
    let id: String
    let label: String
    let light: String
    let dark: String
    let swatch: String
}

struct XSTheme: Equatable {
    let isDark: Bool
    let accentName: String

    static let accents: [XSAccentOption] = [
        .init(id: "glass", label: "曜石", light: "33505C", dark: "B7CDD7", swatch: "33505C"),
        .init(id: "blue", label: "靛蓝", light: "022161", dark: "A9C8F5", swatch: "022161"),
        .init(id: "mint", label: "薄荷", light: "0B6B4F", dark: "7ED0B0", swatch: "0B6B4F"),
        .init(id: "violet", label: "紫藤", light: "5B3FA8", dark: "B9A8E8", swatch: "5B3FA8"),
        .init(id: "sakura", label: "樱粉", light: "A33A6B", dark: "E6A8C3", swatch: "A33A6B"),
        .init(id: "orange", label: "暖橙", light: "A85A18", dark: "E7BC96", swatch: "A85A18"),
        .init(id: "mist", label: "雾蓝", light: "5B8798", dark: "A8C6D2", swatch: "5B8798"),
        .init(id: "celadon", label: "青瓷", light: "5E8A80", dark: "A5C8BE", swatch: "5E8A80"),
        .init(id: "lilac", label: "丁香", light: "96738F", dark: "C7A6C1", swatch: "96738F"),
        .init(id: "sand", label: "沙丘", light: "A78349", dark: "D6B98A", swatch: "A78349")
    ]

    static func accent(_ name: String) -> XSAccentOption {
        accents.first { $0.id == name } ?? accents[0]
    }

    var bg: Color { Color(hex: isDark ? "121418" : "F5F5F5") }
    var surface: Color { Color(hex: isDark ? "1B1E24" : "FFFFFF") }
    var surface2: Color { Color(hex: isDark ? "252931" : "F3F6FB") }
    var ink: Color { Color(hex: isDark ? "E6E8EC" : "0B1F3A") }
    var inkSoft: Color { Color(hex: isDark ? "C9CDD4" : "263A56") }
    var muted: Color { Color(hex: isDark ? "9BA3AE" : "65758C") }
    var red: Color { Color(hex: isDark ? "FF9A93" : "B3261E") }
    var green: Color { Color(hex: isDark ? "8FD5AA" : "2E6B45") }
    var blue: Color { Color(hex: isDark ? "9CC4FF" : "2E5CA6") }
    var accent: Color {
        let a = XSTheme.accent(accentName)
        return Color(hex: isDark ? a.dark : a.light)
    }
    var accentSoft: Color { accent.opacity(isDark ? 0.18 : 0.12) }
    /// 强调色底上的文字色：浅色模式用白色，深色模式用深底。
    var onAccent: Color {
        if accentName == "glass" {
            return Color(hex: isDark ? "0E181C" : "FFFFFF")
        }
        return isDark ? Color(hex: "0B1620") : Color(hex: "FFFFFF")
    }
    /// 选中的强调色色块（浅色模式下显示，深色模式混亮）。
    var swatch: Color { Color(hex: XSTheme.accent(accentName).swatch) }
}

private struct XSThemeKey: EnvironmentKey {
    static let defaultValue = XSTheme(isDark: false, accentName: "glass")
}

extension EnvironmentValues {
    var xsTheme: XSTheme {
        get { self[XSThemeKey.self] }
        set { self[XSThemeKey.self] = newValue }
    }
}

enum XSResolvedTheme {
    /// 把主题模式 + 系统配色解析成最终的 isDark。
    static func isDark(mode: String, system: ColorScheme) -> Bool {
        switch mode {
        case "dark": return true
        case "light": return false
        default: return system == .dark
        }
    }
}

// MARK: - 颜色工具

extension Color {
    init(hex: String) {
        var s = hex.trimmingCharacters(in: .whitespacesAndNewlines)
        if s.hasPrefix("#") { s.removeFirst() }
        var v: UInt64 = 0
        Scanner(string: s).scanHexInt64(&v)
        let r, g, b, a: Double
        if s.count == 8 {
            a = Double((v >> 24) & 0xFF) / 255
            r = Double((v >> 16) & 0xFF) / 255
            g = Double((v >> 8) & 0xFF) / 255
            b = Double(v & 0xFF) / 255
        } else {
            a = 1
            r = Double((v >> 16) & 0xFF) / 255
            g = Double((v >> 8) & 0xFF) / 255
            b = Double(v & 0xFF) / 255
        }
        self.init(.sRGB, red: r, green: g, blue: b, opacity: a)
    }
}

// MARK: - 间距 / 圆角 / 字号

enum XSMetrics {
    static let s1: CGFloat = 4
    static let s2: CGFloat = 8
    static let s3: CGFloat = 12
    static let s4: CGFloat = 16
    static let s5: CGFloat = 24
    static let s6: CGFloat = 32
    static let page: CGFloat = 16
    /// 仅允许 6 / 10 / 16 三档圆角。
    static let radiusS: CGFloat = 6
    static let radiusM: CGFloat = 10
    static let radiusL: CGFloat = 16
}

/// 全站只用四种字号：大标题 24、区块 17、正文 15、辅助 12。
enum XSFont {
    static let title = Font.system(size: 24, weight: .bold)
    static let headline = Font.system(size: 17, weight: .semibold)
    static let body = Font.system(size: 15, weight: .regular)
    static let bodyEmphasis = Font.system(size: 15, weight: .semibold)
    static let caption = Font.system(size: 12, weight: .regular)
    static let captionEmphasis = Font.system(size: 12, weight: .semibold)
}

// MARK: - 组件

/// 主按钮：强调色填充，圆角 10；不使用边框。
struct XSPrimaryButtonStyle: ButtonStyle {
    @Environment(\.xsTheme) private var theme
    var fullWidth = true

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(XSFont.bodyEmphasis)
            .foregroundStyle(theme.onAccent)
            .frame(maxWidth: fullWidth ? .infinity : nil)
            .frame(minHeight: 48)
            .padding(.horizontal, XSMetrics.s4)
            .background(theme.accent.opacity(configuration.isPressed ? 0.82 : 1))
            .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
    }
}

/// 次按钮：使用 surface2 底色，不用描边。
struct XSSecondaryButtonStyle: ButtonStyle {
    @Environment(\.xsTheme) private var theme
    var fullWidth = true

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(XSFont.bodyEmphasis)
            .foregroundStyle(theme.ink)
            .frame(maxWidth: fullWidth ? .infinity : nil)
            .frame(minHeight: 48)
            .padding(.horizontal, XSMetrics.s4)
            .background(theme.surface2.opacity(configuration.isPressed ? 0.7 : 1))
            .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
    }
}

/// 纯文字按钮。
struct XSTextButtonStyle: ButtonStyle {
    @Environment(\.xsTheme) private var theme
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(XSFont.bodyEmphasis)
            .foregroundStyle(theme.accent.opacity(configuration.isPressed ? 0.55 : 1))
            .frame(minHeight: 40)
            .contentShape(Rectangle())
    }
}

/// 胶囊形筛选块：选中后强调色底。
struct XSChip: View {
    @Environment(\.xsTheme) private var theme
    let title: String
    let selected: Bool
    var icon: String? = nil
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: XSMetrics.s1) {
                if let icon {
                    Image(systemName: icon).font(.system(size: 12, weight: .semibold))
                }
                Text(title).font(XSFont.captionEmphasis)
            }
            .foregroundStyle(selected ? theme.onAccent : theme.inkSoft)
            .padding(.horizontal, XSMetrics.s3)
            .frame(minHeight: 36)
            .background(selected ? theme.accent : theme.surface2)
            .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusS, style: .continuous))
        }
        .buttonStyle(.plain)
    }
}

/// 分段切换（线性图标 + 文字）。
struct XSSegmentedPicker<T: Hashable>: View {
    @Environment(\.xsTheme) private var theme
    let items: [(value: T, label: String)]
    @Binding var selection: T

    var body: some View {
        HStack(spacing: XSMetrics.s1) {
            ForEach(items.indices, id: \.self) { index in
                let item = items[index]
                Button {
                    withAnimation(.easeOut(duration: 0.18)) { selection = item.value }
                } label: {
                    Text(item.label)
                        .font(XSFont.captionEmphasis)
                        .foregroundStyle(selection == item.value ? theme.onAccent : theme.inkSoft)
                        .frame(maxWidth: .infinity)
                        .frame(minHeight: 36)
                        .background(selection == item.value ? theme.accent : Color.clear)
                        .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusS, style: .continuous))
                }
                .buttonStyle(.plain)
            }
        }
        .padding(XSMetrics.s1)
        .background(theme.surface2)
        .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
    }
}

/// 轻提示：悬浮于底部，仅短暂出现。
struct XSToast: View {
    @Environment(\.xsTheme) private var theme
    let message: String

    var body: some View {
        Text(message)
            .font(XSFont.body)
            .foregroundStyle(Color(hex: "FFFFFF"))
            .multilineTextAlignment(.center)
            .padding(.horizontal, XSMetrics.s4)
            .padding(.vertical, XSMetrics.s3)
            .background(Color(hex: "11161C").opacity(0.94))
            .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
            .shadow(color: .black.opacity(0.18), radius: 16, y: 6)
            .padding(.horizontal, XSMetrics.s5)
            .accessibilityAddTraits(.isStaticText)
    }
}

/// 空状态：图标 + 一句话，不加装饰性徽章。
struct XSEmptyState: View {
    @Environment(\.xsTheme) private var theme
    let icon: String
    let text: String
    var hint: String? = nil

    var body: some View {
        VStack(spacing: XSMetrics.s3) {
            Image(systemName: icon)
                .font(.system(size: 32, weight: .light))
                .foregroundStyle(theme.muted.opacity(0.7))
            Text(text)
                .font(XSFont.body)
                .foregroundStyle(theme.inkSoft)
                .multilineTextAlignment(.center)
            if let hint {
                Text(hint)
                    .font(XSFont.caption)
                    .foregroundStyle(theme.muted)
                    .multilineTextAlignment(.center)
            }
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, XSMetrics.s6)
        .padding(.horizontal, XSMetrics.s4)
    }
}

/// 区块标题：用留白分组，不画线。
struct XSSectionHeader: View {
    @Environment(\.xsTheme) private var theme
    let title: String
    var trailing: String? = nil
    var trailingAction: (() -> Void)? = nil

    var body: some View {
        HStack(alignment: .firstTextBaseline) {
            Text(title)
                .font(XSFont.headline)
                .foregroundStyle(theme.ink)
            Spacer(minLength: XSMetrics.s2)
            if let trailing {
                if let trailingAction {
                    Button(trailing, action: trailingAction)
                        .font(XSFont.caption)
                        .foregroundStyle(theme.accent)
                } else {
                    Text(trailing)
                        .font(XSFont.caption)
                        .foregroundStyle(theme.muted)
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

/// 可点击的设置/功能行：图标 + 标题，无边框。
struct XSActionRow: View {
    @Environment(\.xsTheme) private var theme
    let icon: String
    let title: String
    var subtitle: String? = nil
    var tint: Color? = nil
    var showChevron = true
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: XSMetrics.s3) {
                Image(systemName: icon)
                    .font(.system(size: 16, weight: .regular))
                    .foregroundStyle(tint ?? theme.inkSoft)
                    .frame(width: 24)
                VStack(alignment: .leading, spacing: 2) {
                    Text(title)
                        .font(XSFont.body)
                        .foregroundStyle(theme.ink)
                    if let subtitle {
                        Text(subtitle)
                            .font(XSFont.caption)
                            .foregroundStyle(theme.muted)
                    }
                }
                Spacer(minLength: XSMetrics.s2)
                if showChevron {
                    Image(systemName: "chevron.right")
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(theme.muted.opacity(0.7))
                }
            }
            .frame(maxWidth: .infinity, minHeight: 48, alignment: .leading)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}

/// 全宽开关行。
struct XSToggleRow: View {
    @Environment(\.xsTheme) private var theme
    let icon: String
    let title: String
    var subtitle: String? = nil
    @Binding var isOn: Bool

    var body: some View {
        HStack(spacing: XSMetrics.s3) {
            Image(systemName: icon)
                .font(.system(size: 16, weight: .regular))
                .foregroundStyle(theme.inkSoft)
                .frame(width: 24)
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(XSFont.body)
                    .foregroundStyle(theme.ink)
                if let subtitle {
                    Text(subtitle)
                        .font(XSFont.caption)
                        .foregroundStyle(theme.muted)
                }
            }
            Spacer(minLength: XSMetrics.s2)
            Toggle("", isOn: $isOn).labelsHidden().tint(theme.accent)
        }
        .frame(minHeight: 48)
    }
}

/// 圆角输入框：无描边，用 surface2 与留白区分。
struct XSInputField: View {
    @Environment(\.xsTheme) private var theme
    let icon: String
    let placeholder: String
    @Binding var text: String
    var secure = false
    var keyboard: UIKeyboardType = .default

    var body: some View {
        HStack(spacing: XSMetrics.s2) {
            Image(systemName: icon)
                .font(.system(size: 15, weight: .regular))
                .foregroundStyle(theme.muted)
            Group {
                if secure {
                    SecureField(placeholder, text: $text)
                } else {
                    TextField(placeholder, text: $text)
                }
            }
            .font(XSFont.body)
            .foregroundStyle(theme.ink)
            .keyboardType(keyboard)
            .textInputAutocapitalization(.never)
            .autocorrectionDisabled()
        }
        .padding(.horizontal, XSMetrics.s3)
        .frame(minHeight: 48)
        .background(theme.surface2)
        .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
    }
}

/// 大圆角容器（仅用于整块内容区，避免嵌套产生卡片套卡片）。
struct XSPanel<Content: View>: View {
    @Environment(\.xsTheme) private var theme
    var padding: CGFloat = XSMetrics.s4
    @ViewBuilder var content: () -> Content

    var body: some View {
        content()
            .padding(padding)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(theme.surface)
            .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusL, style: .continuous))
    }
}

/// 细进度条，无边框。
struct XSProgressBar: View {
    @Environment(\.xsTheme) private var theme
    /// 0...1，传 nil 表示不确定进度。
    var value: Double?
    var tint: Color? = nil

    var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .leading) {
                Capsule().fill(theme.surface2)
                if let value {
                    Capsule()
                        .fill(tint ?? theme.accent)
                        .frame(width: max(0, min(1, value)) * geo.size.width)
                        .animation(.easeOut(duration: 0.2), value: value)
                } else {
                    Capsule()
                        .fill(tint ?? theme.accent)
                        .frame(width: geo.size.width * 0.36)
                        .offset(x: geo.size.width * 0.32)
                        .opacity(0.6)
                }
            }
        }
        .frame(height: 6)
        .clipShape(Capsule())
    }
}

// MARK: - 格式化

enum XSFormat {
    static func bytes(_ value: Int64) -> String {
        let f = ByteCountFormatter()
        f.countStyle = .file
        f.allowedUnits = [.useKB, .useMB, .useGB]
        return f.string(fromByteCount: value)
    }

    static func duration(_ seconds: Double) -> String {
        guard seconds.isFinite, seconds >= 0 else { return "00:00" }
        let total = Int(seconds.rounded())
        let h = total / 3600
        let m = (total % 3600) / 60
        let s = total % 60
        if h > 0 { return String(format: "%d:%02d:%02d", h, m, s) }
        return String(format: "%02d:%02d", m, s)
    }

    static func shortNumber(_ n: Int) -> String {
        if n >= 10_000 {
            return String(format: "%.1f万", Double(n) / 10_000)
        }
        return "\(n)"
    }

    static func dateString(_ date: Date = Date()) -> String {
        let f = DateFormatter()
        f.locale = Locale(identifier: "zh_CN")
        f.dateFormat = "yyyy-MM-dd"
        return f.string(from: date)
    }
}
