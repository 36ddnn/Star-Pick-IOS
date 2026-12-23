import SwiftUI
import PhotosUI

struct SettingsView: View {
    @EnvironmentObject var app: AppStore
    @EnvironmentObject var music: MusicStore
    @Environment(\.xsTheme) private var theme

    @State private var avatarItem: PhotosPickerItem?
    @State private var changingAvatar = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: XSMetrics.s5) {
                    Text("设置")
                        .font(XSFont.title)
                        .foregroundStyle(theme.ink)
                        .frame(maxWidth: .infinity, alignment: .leading)
                    profilePanel
                    section("外观") {
                        navRow(icon: "paintpalette", title: "主题与外观", subtitle: "模式、强调色、首页 Logo") {
                            ThemeAppearanceView()
                        }
                    }
                    section("功能") {
                        navRow(icon: "slider.horizontal.3", title: "功能开关", subtitle: "解析、保存、音乐、素材") {
                            FeatureFlagsView()
                        }
                        navRow(icon: "person.badge.key", title: "解析账号", subtitle: app.data.api == nil ? "尚未创建解析账号" : "剩余 \(app.data.api?.points ?? 0) 点 · \(app.data.api?.status ?? "未知")") {
                            ApiAccountView()
                        }
                        navRow(icon: "tray.and.arrow.down", title: "保存与相册", subtitle: "实况照片、背景音乐、同步相册") {
                            SaveSettingsView()
                        }
                        navRow(icon: "music.note", title: "音乐播放", subtitle: "音质转码、频谱、封面") {
                            MusicSettingsView()
                        }
                        navRow(icon: "text.alignleft", title: "歌词", subtitle: "字号、字体、对齐、双语") {
                            LyricSettingsView()
                        }
                        navRow(icon: "globe", title: "在线搜索与素材", subtitle: "搜索来源、素材合并") {
                            SearchSettingsView()
                        }
                    }
                    section("通用") {
                        navRow(icon: "internaldrive", title: "缓存与记录", subtitle: "缓存 \(XSFormat.bytes(app.cacheSize()))") {
                            CacheView()
                        }
                    }
                    section("关于") {
                        navRow(icon: "info.circle", title: "关于星拾", subtitle: "版本 \(XSConstants.appVersion)（\(XSConstants.appVersionCode)）") {
                            AboutView()
                        }
                    }
                }
                .padding(.horizontal, XSMetrics.page)
                .padding(.top, XSMetrics.s3)
                .padding(.bottom, XSMetrics.s6)
            }
            .background(theme.bg.ignoresSafeArea())
            .toolbar(.hidden, for: .navigationBar)
        }
        .onChange(of: avatarItem) { _, item in
            guard let item else { return }
            Task { await loadAvatar(item) }
        }
    }

    // MARK: 个人资料
    private var profilePanel: some View {
        XSPanel {
            VStack(alignment: .leading, spacing: XSMetrics.s4) {
                HStack(spacing: XSMetrics.s4) {
                    ZStack {
                        Circle().fill(theme.accentSoft)
                        if let image = XSImageCodec.image(from: app.data.profile.avatarData) {
                            Image(uiImage: image)
                                .resizable()
                                .scaledToFill()
                                .clipShape(Circle())
                        } else {
                            Text(String((app.data.profile.name.isEmpty ? "优" : app.data.profile.name).prefix(1)))
                                .font(XSFont.title)
                                .foregroundStyle(theme.accent)
                        }
                    }
                    .frame(width: 64, height: 64)

                    VStack(alignment: .leading, spacing: XSMetrics.s2) {
                        PhotosPicker(selection: $avatarItem, matching: .images) {
                            Text(changingAvatar ? "正在处理" : "更换头像")
                                .font(XSFont.captionEmphasis)
                                .foregroundStyle(theme.accent)
                                .frame(minHeight: 36)
                                .padding(.horizontal, XSMetrics.s3)
                                .background(theme.accentSoft)
                                .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusS, style: .continuous))
                        }
                        .disabled(changingAvatar)
                        if !app.data.profile.avatarData.isEmpty {
                            Button("恢复默认头像") {
                                app.data.profile.avatarData = ""
                            }
                            .font(XSFont.caption)
                            .foregroundStyle(theme.muted)
                        }
                    }
                    Spacer()
                }

                XSInputField(icon: "person", placeholder: "昵称", text: $app.data.profile.name)
                XSInputField(icon: "text.quote", placeholder: "个性签名", text: $app.data.profile.signature)
            }
        }
    }

    private func loadAvatar(_ item: PhotosPickerItem) async {
        changingAvatar = true
        defer {
            changingAvatar = false
            avatarItem = nil
        }
        guard let data = try? await item.loadTransferable(type: Data.self),
              let image = UIImage(data: data),
              let url = XSImageCodec.dataURL(from: image, maxSide: 512) else {
            app.showToast("头像读取失败，请换一张图片")
            return
        }
        app.data.profile.avatarData = url
        app.showToast("头像已更新")
    }

    // MARK: 分组与导航行
    @ViewBuilder
    private func section<Content: View>(_ title: String, @ViewBuilder _ content: @escaping () -> Content) -> some View {
        VStack(alignment: .leading, spacing: XSMetrics.s2) {
            Text(title)
                .font(XSFont.headline)
                .foregroundStyle(theme.ink)
            XSPanel(padding: XSMetrics.s3) {
                VStack(spacing: 0) {
                    content()
                }
            }
        }
    }

    private func navRow<Destination: View>(icon: String, title: String, subtitle: String? = nil, @ViewBuilder destination: @escaping () -> Destination) -> some View {
        NavigationLink {
            destination()
        } label: {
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
                            .lineLimit(1)
                    }
                }
                Spacer(minLength: XSMetrics.s2)
                Image(systemName: "chevron.right")
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(theme.muted.opacity(0.7))
            }
            .frame(maxWidth: .infinity, minHeight: 52, alignment: .leading)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}
