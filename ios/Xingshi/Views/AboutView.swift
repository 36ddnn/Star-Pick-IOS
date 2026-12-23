import SwiftUI

struct AboutView: View {
    @Environment(\.xsTheme) private var theme
    @Environment(\.openURL) private var openURL
    @State private var checking = false
    @State private var updateStatus = ""
    @State private var foundRelease: (version: String, url: String)?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: XSMetrics.s5) {
                hero
                links
                changelog
                Text("星拾取图 · iOS 原生版")
                    .font(XSFont.caption)
                    .foregroundStyle(theme.muted)
                    .frame(maxWidth: .infinity, alignment: .center)
            }
            .padding(.horizontal, XSMetrics.page)
            .padding(.top, XSMetrics.s4)
            .padding(.bottom, XSMetrics.s6)
        }
        .background(theme.bg.ignoresSafeArea())
        .navigationTitle("关于星拾")
        .navigationBarTitleDisplayMode(.inline)
        .alert("发现新版本 \(foundRelease?.version ?? "")", isPresented: Binding(
            get: { foundRelease != nil },
            set: { if !$0 { foundRelease = nil } }
        )) {
            Button("稍后", role: .cancel) { foundRelease = nil }
            Button("去下载") {
                if let url = foundRelease?.url, let u = URL(string: url) { openURL(u) }
                foundRelease = nil
            }
        } message: {
            Text("新版本已经发布，可以前往项目主页下载。")
        }
    }

    private var hero: some View {
        VStack(spacing: XSMetrics.s3) {
            Image("Logo")
                .resizable()
                .scaledToFit()
                .frame(width: 88, height: 88)
                .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusL, style: .continuous))
            Text("星拾取图")
                .font(XSFont.title)
                .foregroundStyle(theme.ink)
            Text("版本 \(XSConstants.appVersion)（\(XSConstants.appVersionCode)）· 构建 \(XSConstants.buildNumber)")
                .font(XSFont.caption)
                .foregroundStyle(theme.muted)
            Text("解析、保存、音乐与素材，装进一个安静的角落。")
                .font(XSFont.body)
                .foregroundStyle(theme.inkSoft)
                .multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, XSMetrics.s4)
    }

    private var links: some View {
        XSPanel(padding: XSMetrics.s3) {
            VStack(spacing: 0) {
                XSActionRow(icon: "arrow.down.circle", title: "检查更新", subtitle: checking ? "正在检查" : (updateStatus.isEmpty ? "当前版本 \(XSConstants.appVersion)" : updateStatus)) {
                    Task { await checkUpdate() }
                }
                XSActionRow(icon: "book", title: "使用教程") {
                    if let u = URL(string: XSConstants.usageGuideURL) { openURL(u) }
                }
                XSActionRow(icon: "livephoto", title: "实况照片教程") {
                    if let u = URL(string: XSConstants.liveGuideURL) { openURL(u) }
                }
                XSActionRow(icon: "chevron.left.forwardslash.chevron.right", title: "项目主页") {
                    if let u = URL(string: XSConstants.repoPage) { openURL(u) }
                }
                ShareLink(item: XSConstants.shareText) {
                    HStack(spacing: XSMetrics.s3) {
                        Image(systemName: "square.and.arrow.up")
                            .font(.system(size: 16, weight: .regular))
                            .foregroundStyle(theme.inkSoft)
                            .frame(width: 24)
                        Text("分享给朋友")
                            .font(XSFont.body)
                            .foregroundStyle(theme.ink)
                        Spacer(minLength: XSMetrics.s2)
                    }
                    .frame(minHeight: 48)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            }
        }
    }

    private var changelog: some View {
        VStack(alignment: .leading, spacing: XSMetrics.s2) {
            XSSectionHeader(title: "更新日志")
            XSPanel(padding: XSMetrics.s4) {
                VStack(alignment: .leading, spacing: XSMetrics.s4) {
                    ForEach(XSConstants.changelog) { item in
                        VStack(alignment: .leading, spacing: XSMetrics.s1) {
                            Text("v\(item.version)")
                                .font(XSFont.headline)
                                .foregroundStyle(theme.ink)
                            ForEach(Array(item.notes.enumerated()), id: \.offset) { _, note in
                                Text(note)
                                    .font(XSFont.body)
                                    .foregroundStyle(theme.inkSoft)
                                    .fixedSize(horizontal: false, vertical: true)
                            }
                        }
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
    }

    private func checkUpdate() async {
        guard !checking else { return }
        checking = true
        defer { checking = false }
        let url = XSConstants.remoteBase + "/latest.json"
        guard let obj = await XSHTTP.jsonObject(url: url) else {
            updateStatus = "检查失败，请稍后重试"
            return
        }
        let remoteCode = (obj["versionCode"] as? NSNumber)?.intValue ?? 0
        let remoteVersion = (obj["version"] as? String) ?? ""
        let download = (obj["url"] as? String) ?? XSConstants.repoPage
        if remoteCode > XSConstants.appVersionCode, !remoteVersion.isEmpty {
            updateStatus = "发现新版本 \(remoteVersion)"
            foundRelease = (remoteVersion, download)
        } else {
            updateStatus = "已是最新版本"
        }
    }
}
