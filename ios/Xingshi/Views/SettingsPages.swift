import SwiftUI

// MARK: - 功能开关

struct FeatureFlagsView: View {
    @EnvironmentObject var app: AppStore
    @Environment(\.xsTheme) private var theme

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: XSMetrics.s4) {
                XSPanel {
                    VStack(spacing: 0) {
                        XSToggleRow(icon: "arrow.down.doc", title: "解析", subtitle: "首页贴链接解析入口", isOn: $app.data.settings.parseEnabled)
                        XSToggleRow(icon: "tray.full", title: "保存列表", subtitle: "已保存内容与导出", isOn: $app.data.settings.savesEnabled)
                        XSToggleRow(icon: "music.note", title: "音乐", subtitle: "歌单、搜索与播放器", isOn: $app.data.settings.musicEnabled)
                        XSToggleRow(icon: "square.grid.2x2", title: "素材", subtitle: "公开素材聚合页", isOn: $app.data.settings.materialEnabled)
                    }
                }
                Text("关闭的功能会从底部标签栏隐藏，重新打开即可恢复。")
                    .font(XSFont.caption)
                    .foregroundStyle(theme.muted)
            }
            .padding(.horizontal, XSMetrics.page)
            .padding(.top, XSMetrics.s4)
        }
        .background(theme.bg.ignoresSafeArea())
        .navigationTitle("功能开关")
        .navigationBarTitleDisplayMode(.inline)
    }
}

// MARK: - 解析账号

struct ApiAccountView: View {
    @EnvironmentObject var app: AppStore
    @Environment(\.xsTheme) private var theme
    @State private var busy = false
    @State private var showResetConfirm = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: XSMetrics.s4) {
                if let api = app.data.api {
                    XSPanel {
                        VStack(alignment: .leading, spacing: XSMetrics.s3) {
                            infoLine("账号", api.username)
                            infoLine("UID", api.uid.isEmpty ? "—" : api.uid)
                            infoLine("KEY", api.key.isEmpty ? "—" : maskedKey(api.key))
                            infoLine("剩余点数", "\(api.points)")
                            infoLine("账号状态", api.status.isEmpty ? "未知" : api.status)
                            if api.checkedAt > 0 {
                                infoLine("上次检查", XSFormat.dateString(Date(timeIntervalSince1970: api.checkedAt / 1000)))
                            }
                        }
                    }
                    Button {
                        Task { await refresh() }
                    } label: {
                        HStack(spacing: XSMetrics.s2) {
                            if busy { ProgressView().tint(theme.onAccent) }
                            Text(busy ? "请求中" : "刷新点数")
                        }
                    }
                    .buttonStyle(XSPrimaryButtonStyle())
                    .disabled(busy)

                    Button("重新创建解析账号") { showResetConfirm = true }
                        .buttonStyle(XSSecondaryButtonStyle())
                        .disabled(busy)
                } else {
                    XSEmptyState(icon: "person.badge.key", text: "还没有解析账号", hint: "首次解析时会自动创建，也可以现在手动创建")
                    Button {
                        Task { await create() }
                    } label: {
                        HStack(spacing: XSMetrics.s2) {
                            if busy { ProgressView().tint(theme.onAccent) }
                            Text(busy ? "创建中" : "创建解析账号")
                        }
                    }
                    .buttonStyle(XSPrimaryButtonStyle())
                    .disabled(busy)
                }
                Text("解析账号由第三方解析服务分配，仅用于换取解析额度。")
                    .font(XSFont.caption)
                    .foregroundStyle(theme.muted)
            }
            .padding(.horizontal, XSMetrics.page)
            .padding(.top, XSMetrics.s4)
        }
        .background(theme.bg.ignoresSafeArea())
        .navigationTitle("解析账号")
        .navigationBarTitleDisplayMode(.inline)
        .alert("重新创建解析账号？", isPresented: $showResetConfirm) {
            Button("取消", role: .cancel) {}
            Button("重新创建", role: .destructive) {
                Task { await recreate() }
            }
        } message: {
            Text("旧账号会留在服务器上，新账号会重新注册并获取额度。")
        }
    }

    private func infoLine(_ title: String, _ value: String) -> some View {
        HStack(alignment: .firstTextBaseline) {
            Text(title)
                .font(XSFont.caption)
                .foregroundStyle(theme.muted)
                .frame(width: 72, alignment: .leading)
            Text(value)
                .font(XSFont.body)
                .foregroundStyle(theme.ink)
                .textSelection(.enabled)
            Spacer(minLength: 0)
        }
    }

    private func maskedKey(_ key: String) -> String {
        guard key.count > 8 else { return key }
        return key.prefix(4) + "…" + key.suffix(4)
    }

    private func refresh() async {
        busy = true
        defer { busy = false }
        do {
            let r = try await XSParseService.fetchPoints()
            app.data.api?.points = r.points
            app.data.api?.status = r.status
            app.data.api?.checkedAt = Date().timeIntervalSince1970 * 1000
            app.showToast("剩余点数：\(r.points)")
        } catch {
            app.showToast(error.localizedDescription)
        }
    }

    private func create() async {
        busy = true
        defer { busy = false }
        do {
            let account = try await XSParseService.createAccount()
            app.data.api = account
            app.showToast("解析账号已创建")
        } catch {
            app.showToast(error.localizedDescription)
        }
    }

    private func recreate() async {
        busy = true
        defer { busy = false }
        do {
            let account = try await XSParseService.createAccount()
            app.data.api = account
            app.showToast("已创建新的解析账号")
        } catch {
            app.showToast(error.localizedDescription)
        }
    }
}

// MARK: - 保存与相册

struct SaveSettingsView: View {
    @EnvironmentObject var app: AppStore
    @Environment(\.xsTheme) private var theme

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: XSMetrics.s4) {
                XSPanel {
                    VStack(spacing: 0) {
                        XSToggleRow(icon: "livephoto", title: "实况照片按实况保存", subtitle: "关闭后实况会保存为视频", isOn: $app.data.settings.liveSave)
                        XSToggleRow(icon: "music.note", title: "同时解析背景音乐", subtitle: "解析结果里附带作品背景音乐", isOn: $app.data.settings.parseMusic)
                        XSToggleRow(icon: "arrow.down.circle", title: "延迟加载大图", subtitle: "解析完成后按需下载原图与封面", isOn: $app.data.settings.lazyLoad)
                    }
                }

                VStack(alignment: .leading, spacing: XSMetrics.s2) {
                    Text("实况照片协议")
                        .font(XSFont.headline)
                        .foregroundStyle(theme.ink)
                    XSPanel(padding: XSMetrics.s3) {
                        VStack(spacing: 0) {
                            ForEach(XSConstants.liveProtocols, id: \.key) { item in
                                Button {
                                    app.data.settings.liveProtocol = item.key
                                } label: {
                                    HStack {
                                        Text(item.name)
                                            .font(XSFont.body)
                                            .foregroundStyle(theme.ink)
                                        Spacer()
                                        if app.data.settings.liveProtocol == item.key {
                                            Image(systemName: "checkmark")
                                                .font(.system(size: 14, weight: .semibold))
                                                .foregroundStyle(theme.accent)
                                        }
                                    }
                                    .frame(minHeight: 48)
                                    .contentShape(Rectangle())
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                }

                Text("保存的图片、视频与实况会写入系统相册「星拾取图」相簿，同时保留一份在应用沙盒中以便导出。iOS 版音频原样保存，不做转码。")
                    .font(XSFont.caption)
                    .foregroundStyle(theme.muted)
            }
            .padding(.horizontal, XSMetrics.page)
            .padding(.top, XSMetrics.s4)
        }
        .background(theme.bg.ignoresSafeArea())
        .navigationTitle("保存与相册")
        .navigationBarTitleDisplayMode(.inline)
    }
}

// MARK: - 音乐播放

struct MusicSettingsView: View {
    @EnvironmentObject var app: AppStore
    @EnvironmentObject var music: MusicStore
    @Environment(\.xsTheme) private var theme

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: XSMetrics.s4) {
                XSPanel {
                    VStack(spacing: 0) {
                        XSToggleRow(icon: "waveform", title: "显示频谱", subtitle: "播放页封面下方的动态条", isOn: $app.data.music.spectrumOn)
                        XSToggleRow(icon: "circle.dashed", title: "封面随节奏呼吸", subtitle: "播放时封面轻微缩放", isOn: $app.data.music.coverPulse)
                        XSToggleRow(icon: "dial.medium", title: "响度归一化", subtitle: "按下方增益补偿音量", isOn: $app.data.music.loudnessNorm)
                    }
                }

                VStack(alignment: .leading, spacing: XSMetrics.s2) {
                    Text("封面形状")
                        .font(XSFont.headline)
                        .foregroundStyle(theme.ink)
                    HStack(spacing: XSMetrics.s2) {
                        XSChip(title: "方形", selected: app.data.music.coverStyle != "circle", icon: "square") {
                            app.data.music.coverStyle = "square"
                        }
                        XSChip(title: "圆形", selected: app.data.music.coverStyle == "circle", icon: "circle") {
                            app.data.music.coverStyle = "circle"
                        }
                    }
                }

                VStack(alignment: .leading, spacing: XSMetrics.s2) {
                    HStack {
                        Text("音量增益")
                            .font(XSFont.headline)
                            .foregroundStyle(theme.ink)
                        Spacer()
                        Text("\(app.data.music.volumeGain)%")
                            .font(XSFont.caption)
                            .foregroundStyle(theme.muted)
                    }
                    Slider(
                        value: Binding(
                            get: { Double(app.data.music.volumeGain) },
                            set: { newValue in
                                app.data.music.volumeGain = Int(newValue.rounded())
                                music.updateVolume()
                            }
                        ),
                        in: 50...200,
                        step: 10
                    )
                    .tint(theme.accent)
                    Text("实际音量 = 播放页音量 × 增益，最高不超过系统上限。")
                        .font(XSFont.caption)
                        .foregroundStyle(theme.muted)
                }

                Text("iOS 版支持后台播放与锁屏控制，音频原样播放，不做转码。")
                    .font(XSFont.caption)
                    .foregroundStyle(theme.muted)
            }
            .padding(.horizontal, XSMetrics.page)
            .padding(.top, XSMetrics.s4)
        }
        .background(theme.bg.ignoresSafeArea())
        .navigationTitle("音乐播放")
        .navigationBarTitleDisplayMode(.inline)
    }
}

// MARK: - 歌词

struct LyricSettingsView: View {
    @EnvironmentObject var app: AppStore
    @Environment(\.xsTheme) private var theme

    private let families: [(key: String, name: String)] = [("sans", "无衬线"), ("serif", "衬线"), ("rounded", "圆体")]
    private let aligns: [(key: String, name: String)] = [("left", "左对齐"), ("center", "居中"), ("right", "右对齐")]
    private let bilinguals: [(key: String, name: String)] = [("orig", "原文"), ("trans", "译文"), ("both", "双语")]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: XSMetrics.s5) {
                VStack(alignment: .leading, spacing: XSMetrics.s2) {
                    HStack {
                        Text("字号倍率")
                            .font(XSFont.headline)
                            .foregroundStyle(theme.ink)
                        Spacer()
                        Text(String(format: "%.1f×", app.data.settings.lyricSize))
                            .font(XSFont.caption)
                            .foregroundStyle(theme.muted)
                    }
                    Slider(value: $app.data.settings.lyricSize, in: 0.8...1.8, step: 0.1)
                        .tint(theme.accent)
                    Text("示例歌词：在星拾里听见喜欢的歌")
                        .font(.system(size: 15 * app.data.settings.lyricSize, weight: .semibold, design: fontDesign))
                        .foregroundStyle(theme.ink)
                }

                choiceSection(title: "字体", items: families, current: app.data.settings.lyricFamily) { value in
                    app.data.settings.lyricFamily = value
                }
                choiceSection(title: "对齐", items: aligns, current: app.data.settings.lyricAlign) { value in
                    app.data.settings.lyricAlign = value
                }
                choiceSection(title: "双语显示", items: bilinguals, current: app.data.settings.lyricBilingual) { value in
                    app.data.settings.lyricBilingual = value
                }

                XSPanel {
                    XSToggleRow(icon: "aqi.medium", title: "非当前行模糊", subtitle: "让正在唱的那句更突出", isOn: $app.data.settings.lyricBlur)
                }
            }
            .padding(.horizontal, XSMetrics.page)
            .padding(.top, XSMetrics.s4)
        }
        .background(theme.bg.ignoresSafeArea())
        .navigationTitle("歌词")
        .navigationBarTitleDisplayMode(.inline)
    }

    private var fontDesign: Font.Design {
        switch app.data.settings.lyricFamily {
        case "serif": return .serif
        case "rounded": return .rounded
        default: return .default
        }
    }

    private func choiceSection(title: String, items: [(key: String, name: String)], current: String, onChange: @escaping (String) -> Void) -> some View {
        VStack(alignment: .leading, spacing: XSMetrics.s2) {
            Text(title)
                .font(XSFont.headline)
                .foregroundStyle(theme.ink)
            HStack(spacing: XSMetrics.s2) {
                ForEach(items, id: \.key) { item in
                    XSChip(title: item.name, selected: current == item.key) {
                        onChange(item.key)
                    }
                }
            }
        }
    }
}

// MARK: - 搜索与素材

struct SearchSettingsView: View {
    @EnvironmentObject var app: AppStore
    @EnvironmentObject var music: MusicStore
    @Environment(\.xsTheme) private var theme
    @State private var showAgreement = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: XSMetrics.s4) {
                XSPanel {
                    VStack(spacing: 0) {
                        Toggle(isOn: Binding(
                            get: { app.data.settings.onlineSearch },
                            set: { newValue in
                                if newValue && app.data.settings.onlineSearchAgreedAt == 0 {
                                    showAgreement = true
                                } else {
                                    app.data.settings.onlineSearch = newValue
                                }
                            }
                        )) {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("开启在线音乐搜索")
                                    .font(XSFont.body)
                                    .foregroundStyle(theme.ink)
                                Text("通过第三方公开搜索接口查找歌曲")
                                    .font(XSFont.caption)
                                    .foregroundStyle(theme.muted)
                            }
                        }
                        .tint(theme.accent)
                        .frame(minHeight: 56)

                        XSToggleRow(icon: "square.stack.3d.up", title: "合并素材来源", subtitle: "把多个公开素材源合并展示", isOn: $app.data.settings.materialMerge)
                        XSToggleRow(icon: "magnifyingglass", title: "首页支持素材搜索", subtitle: "在首页输入关键词时按素材标题查找", isOn: $app.data.settings.homeMaterialSearch)
                    }
                }

                VStack(alignment: .leading, spacing: XSMetrics.s2) {
                    Text("音乐搜索来源")
                        .font(XSFont.headline)
                        .foregroundStyle(theme.ink)
                    HStack(spacing: XSMetrics.s2) {
                        XSChip(title: "网易云", selected: music.searchPlatform == "wy") {
                            music.searchPlatform = "wy"
                        }
                        XSChip(title: "QQ 音乐", selected: music.searchPlatform == "tx") {
                            music.searchPlatform = "tx"
                        }
                    }
                }

                Text("在线搜索需要联网，实际可用性取决于第三方接口状态；找不到歌曲时请换一首或换来源。")
                    .font(XSFont.caption)
                    .foregroundStyle(theme.muted)
            }
            .padding(.horizontal, XSMetrics.page)
            .padding(.top, XSMetrics.s4)
        }
        .background(theme.bg.ignoresSafeArea())
        .navigationTitle("在线搜索与素材")
        .navigationBarTitleDisplayMode(.inline)
        .alert("开启在线搜索", isPresented: $showAgreement) {
            Button("取消", role: .cancel) {}
            Button("同意并开启") {
                app.data.settings.onlineSearch = true
                app.data.settings.onlineSearchAgreedAt = Date().timeIntervalSince1970 * 1000
            }
        } message: {
            Text("在线搜索会向第三方公开接口发送你输入的关键词。结果中的歌曲版权归原作者所有，请勿用于商业用途。")
        }
    }
}

// MARK: - 缓存与记录

struct CacheView: View {
    @EnvironmentObject var app: AppStore
    @Environment(\.xsTheme) private var theme
    @State private var tick = 0
    @State private var showClearRecords = false

    private var savesBytes: Int64 { app.data.saves.reduce(0) { $0 + $1.size } }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: XSMetrics.s4) {
                XSPanel {
                    VStack(alignment: .leading, spacing: XSMetrics.s3) {
                        statLine("临时缓存", XSFormat.bytes(app.cacheSize()))
                        statLine("已保存内容", "\(app.data.saves.count) 项 · \(XSFormat.bytes(savesBytes))")
                        statLine("解析记录", "\(app.data.records.count) 条")
                    }
                }
                Button("清理临时缓存") {
                    app.clearCache()
                    tick += 1
                }
                .buttonStyle(XSPrimaryButtonStyle())

                Button("清空解析记录") {
                    showClearRecords = true
                }
                .buttonStyle(XSSecondaryButtonStyle())

                Text("清理缓存不会删除已保存到沙盒与系统相册的内容。")
                    .font(XSFont.caption)
                    .foregroundStyle(theme.muted)
            }
            .padding(.horizontal, XSMetrics.page)
            .padding(.top, XSMetrics.s4)
        }
        .background(theme.bg.ignoresSafeArea())
        .navigationTitle("缓存与记录")
        .navigationBarTitleDisplayMode(.inline)
        .alert("清空全部解析记录？", isPresented: $showClearRecords) {
            Button("取消", role: .cancel) {}
            Button("清空", role: .destructive) {
                app.clearRecords()
                tick += 1
            }
        } message: {
            Text("只清空首页的最近解析列表，不影响已保存的内容。")
        }
    }

    private func statLine(_ title: String, _ value: String) -> some View {
        HStack {
            Text(title)
                .font(XSFont.body)
                .foregroundStyle(theme.inkSoft)
            Spacer()
            Text(value)
                .font(XSFont.body)
                .foregroundStyle(theme.ink)
        }
    }
}
