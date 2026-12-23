import SwiftUI

struct ThemeAppearanceView: View {
    @EnvironmentObject var app: AppStore
    @Environment(\.xsTheme) private var theme

    private let swatchColumns = Array(repeating: GridItem(.flexible(), spacing: XSMetrics.s3), count: 5)

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: XSMetrics.s5) {
                modeSection
                accentSection
                logoSection
            }
            .padding(.horizontal, XSMetrics.page)
            .padding(.top, XSMetrics.s3)
            .padding(.bottom, XSMetrics.s6)
        }
        .background(theme.bg.ignoresSafeArea())
        .navigationTitle("外观")
        .navigationBarTitleDisplayMode(.inline)
    }

    private var modeSection: some View {
        VStack(alignment: .leading, spacing: XSMetrics.s2) {
            XSSectionHeader(title: "显示模式")
            HStack(spacing: XSMetrics.s2) {
                ForEach(XSThemeMode.allCases) { mode in
                    XSChip(title: mode.label, selected: app.data.settings.themeMode == mode.rawValue,
                           icon: icon(for: mode)) {
                        app.data.settings.themeMode = mode.rawValue
                    }
                }
            }
        }
    }

    private func icon(for mode: XSThemeMode) -> String {
        switch mode {
        case .system: return "circle.lefthalf.filled"
        case .light: return "sun.max"
        case .dark: return "moon"
        }
    }

    private var accentSection: some View {
        VStack(alignment: .leading, spacing: XSMetrics.s3) {
            XSSectionHeader(title: "强调色", trailing: XSTheme.accent(app.data.settings.themeColor).label)
            LazyVGrid(columns: swatchColumns, spacing: XSMetrics.s3) {
                ForEach(XSTheme.accents) { option in
                    let selected = app.data.settings.themeColor == option.id
                    Button {
                        app.data.settings.themeColor = option.id
                    } label: {
                        VStack(spacing: XSMetrics.s1) {
                            ZStack {
                                Circle().fill(Color(hex: option.swatch))
                                if selected {
                                    Image(systemName: "checkmark")
                                        .font(.system(size: 15, weight: .bold))
                                        .foregroundStyle(Color(hex: "FFFFFF"))
                                }
                            }
                            .frame(width: 48, height: 48)
                            Text(option.label)
                                .font(XSFont.caption)
                                .foregroundStyle(selected ? theme.ink : theme.muted)
                        }
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("强调色 \(option.label)")
                    .accessibilityAddTraits(selected ? .isSelected : [])
                }
            }

            XSPanel {
                VStack(alignment: .leading, spacing: XSMetrics.s3) {
                    Text("预览")
                        .font(XSFont.caption)
                        .foregroundStyle(theme.muted)
                    HStack(spacing: XSMetrics.s3) {
                        ZStack {
                            Circle().fill(theme.accentSoft)
                            Image(systemName: "arrow.down.doc")
                                .foregroundStyle(theme.accent)
                        }
                        .frame(width: 40, height: 40)
                        VStack(alignment: .leading, spacing: 2) {
                            Text("解析并保存")
                                .font(XSFont.bodyEmphasis)
                                .foregroundStyle(theme.ink)
                            Text("主操作会用强调色突出")
                                .font(XSFont.caption)
                                .foregroundStyle(theme.muted)
                        }
                        Spacer()
                        Text("保存")
                            .font(XSFont.bodyEmphasis)
                            .foregroundStyle(theme.onAccent)
                            .padding(.horizontal, XSMetrics.s3)
                            .frame(minHeight: 36)
                            .background(theme.accent)
                            .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
                    }
                }
            }
        }
    }

    private var logoSection: some View {
        VStack(alignment: .leading, spacing: XSMetrics.s2) {
            XSSectionHeader(title: "首页 Logo")
            XSPanel {
                VStack(alignment: .leading, spacing: XSMetrics.s3) {
                    Toggle("显示首页 Logo", isOn: $app.data.settings.homeLogo)
                        .font(XSFont.body)
                        .foregroundStyle(theme.ink)
                        .tint(theme.accent)

                    Text("对齐")
                        .font(XSFont.caption)
                        .foregroundStyle(theme.muted)
                    HStack(spacing: XSMetrics.s2) {
                        XSChip(title: "左侧", selected: app.data.settings.homeLogoPos == "tl" || app.data.settings.homeLogoPos == "bl") {
                            app.data.settings.homeLogoPos = app.data.settings.homeLogoPos == "bl" ? "bl" : "tl"
                        }
                        XSChip(title: "右侧", selected: app.data.settings.homeLogoPos == "tr" || app.data.settings.homeLogoPos == "br") {
                            app.data.settings.homeLogoPos = app.data.settings.homeLogoPos == "br" ? "br" : "tr"
                        }
                    }

                    Text("大小")
                        .font(XSFont.caption)
                        .foregroundStyle(theme.muted)
                    HStack(spacing: XSMetrics.s2) {
                        XSChip(title: "小", selected: app.data.settings.homeLogoSize == "sm") {
                            app.data.settings.homeLogoSize = "sm"
                        }
                        XSChip(title: "中", selected: app.data.settings.homeLogoSize == "md") {
                            app.data.settings.homeLogoSize = "md"
                        }
                        XSChip(title: "大", selected: app.data.settings.homeLogoSize == "lg") {
                            app.data.settings.homeLogoSize = "lg"
                        }
                    }
                }
            }
        }
    }
}
