import SwiftUI
import UIKit

struct HomeView: View {
    @EnvironmentObject var app: AppStore
    @EnvironmentObject var music: MusicStore
    @Environment(\.xsTheme) private var theme
    @Environment(\.openURL) private var openURL
    var onOpenPlayer: () -> Void

    @State private var linkText = ""
    @State private var savingAll = false
    @State private var noticeIndex = 0
    @State private var showRecords = false
    @State private var showTheme = false
    private let noticeTimer = Timer.publish(every: 3, on: .main, in: .common).autoconnect()

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: XSMetrics.s5) {
                header
                if !app.notices.isEmpty { noticeBar }
                parsePanel
                warnings
                if let result = app.parsed {
                    ResultCard(result: result, savingAll: $savingAll)
                } else {
                    idlePanel
                }
                if !app.data.records.isEmpty { recordsSection }
                bbhjCard
            }
            .padding(.horizontal, XSMetrics.page)
            .padding(.top, XSMetrics.s3)
            .padding(.bottom, XSMetrics.s6)
        }
        .background(theme.bg.ignoresSafeArea())
        .onReceive(noticeTimer) { _ in
            if app.notices.count > 1 { noticeIndex = (noticeIndex + 1) % app.notices.count }
        }
        .sheet(isPresented: $showTheme) {
            NavigationStack {
                ThemeAppearanceView()
            }
            .environmentObject(app)
            .environmentObject(music)
            .environment(\.xsTheme, theme)
            .preferredColorScheme(app.data.settings.themeMode == "dark" ? .dark : (app.data.settings.themeMode == "light" ? .light : nil))
        }
    }

    // MARK: 头部
    private var header: some View {
        VStack(alignment: .leading, spacing: XSMetrics.s3) {
            if app.data.settings.homeLogo {
                HStack {
                    if app.data.settings.homeLogoPos == "tr" || app.data.settings.homeLogoPos == "br" { Spacer() }
                    Image("HomeLogo")
                        .resizable()
                        .scaledToFit()
                        .frame(height: app.data.settings.homeLogoSize == "sm" ? 20 : (app.data.settings.homeLogoSize == "lg" ? 34 : 26))
                    if app.data.settings.homeLogoPos == "tl" || app.data.settings.homeLogoPos == "bl" { Spacer() }
                }
            }
            HStack(spacing: XSMetrics.s3) {
                ZStack {
                    Circle().fill(theme.accentSoft)
                    if app.data.profile.avatarData.isEmpty {
                        Text(String(app.data.profile.name.prefix(1)))
                            .font(XSFont.headline)
                            .foregroundStyle(theme.accent)
                    } else if let img = XSImageCodec.image(from: app.data.profile.avatarData) {
                        Image(uiImage: img).resizable().scaledToFill().clipShape(Circle())
                    }
                }
                .frame(width: 52, height: 52)
                VStack(alignment: .leading, spacing: 2) {
                    Text(app.data.profile.name.isEmpty ? "优质用户" : app.data.profile.name)
                        .font(XSFont.headline)
                        .foregroundStyle(theme.ink)
                    Text(app.data.profile.signature.isEmpty ? "还没有签名" : app.data.profile.signature)
                        .font(XSFont.caption)
                        .foregroundStyle(theme.muted)
                        .lineLimit(1)
                }
                Spacer()
                Button {
                    showTheme = true
                } label: {
                    Image(systemName: "circle.lefthalf.filled")
                        .font(.system(size: 18))
                        .foregroundStyle(theme.inkSoft)
                        .frame(width: 40, height: 40)
                        .background(theme.surface)
                        .clipShape(Circle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel("主题与外观")
            }
        }
    }

    private var noticeBar: some View {
        let notice = app.notices[min(noticeIndex, app.notices.count - 1)]
        return Button {
            if let url = URL(string: notice.link), notice.link.hasPrefix("http") { openURL(url) }
        } label: {
            HStack(spacing: XSMetrics.s2) {
                Image(systemName: "megaphone")
                    .font(.system(size: 13))
                    .foregroundStyle(theme.accent)
                if notice.isAd {
                    Text("AD")
                        .font(XSFont.captionEmphasis)
                        .foregroundStyle(theme.onAccent)
                        .padding(.horizontal, 4)
                        .background(theme.accent)
                        .clipShape(RoundedRectangle(cornerRadius: 4))
                }
                Text(notice.title)
                    .font(XSFont.caption)
                    .foregroundStyle(theme.inkSoft)
                    .lineLimit(1)
                Spacer(minLength: 0)
            }
            .padding(.horizontal, XSMetrics.s3)
            .frame(height: 36)
            .background(theme.surface)
            .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusS, style: .continuous))
        }
        .buttonStyle(.plain)
    }

    // MARK: 解析输入
    private var parsePanel: some View {
        VStack(alignment: .leading, spacing: XSMetrics.s3) {
            HStack(alignment: .firstTextBaseline) {
                Text("短视频解析")
                    .font(XSFont.headline)
                    .foregroundStyle(theme.ink)
                Spacer()
                Text(app.loading ? "解析中" : "在线")
                    .font(XSFont.caption)
                    .foregroundStyle(app.loading ? theme.accent : theme.muted)
            }
            ZStack(alignment: .topLeading) {
                if linkText.isEmpty {
                    Text("粘贴短视频、图集或音乐分享链接")
                        .font(XSFont.body)
                        .foregroundStyle(theme.muted)
                        .padding(.top, 10)
                        .padding(.leading, 6)
                }
                TextEditor(text: $linkText)
                    .font(XSFont.body)
                    .foregroundStyle(theme.ink)
                    .scrollContentBackground(.hidden)
                    .frame(minHeight: 84, maxHeight: 130)
                    .padding(.horizontal, 2)
            }
            .padding(XSMetrics.s2)
            .background(theme.surface2)
            .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))

            HStack(spacing: XSMetrics.s2) {
                Button {
                    if let s = UIPasteboard.general.string { linkText = s }
                } label: {
                    Label("粘贴", systemImage: "doc.on.clipboard")
                }
                .buttonStyle(.plain)
                .font(XSFont.captionEmphasis)
                .foregroundStyle(theme.inkSoft)
                .padding(.horizontal, XSMetrics.s3)
                .frame(height: 36)
                .background(theme.surface2)
                .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusS, style: .continuous))

                Button {
                    linkText = ""
                } label: {
                    Label("清空", systemImage: "xmark")
                }
                .buttonStyle(.plain)
                .font(XSFont.captionEmphasis)
                .foregroundStyle(theme.inkSoft)
                .padding(.horizontal, XSMetrics.s3)
                .frame(height: 36)
                .background(theme.surface2)
                .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusS, style: .continuous))

                Spacer()
                if !linkText.isEmpty {
                    Button {
                        Task { await app.parse(linkText) }
                    } label: {
                        Label("解析", systemImage: "arrow.right.circle.fill")
                    }
                    .buttonStyle(.plain)
                    .font(XSFont.captionEmphasis)
                    .foregroundStyle(theme.onAccent)
                    .padding(.horizontal, XSMetrics.s3)
                    .frame(height: 36)
                    .background(theme.accent)
                    .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusS, style: .continuous))
                }
            }

            Button {
                Task { await app.parse(linkText) }
            } label: {
                HStack(spacing: XSMetrics.s2) {
                    if app.loading { ProgressView().tint(theme.onAccent) }
                    Text(app.loading ? "正在解析" : "开始解析")
                }
            }
            .buttonStyle(XSPrimaryButtonStyle())
            .disabled(app.loading)

            Text("仅用于学习，请勿商用。请下载 24 小时内彻底删除内容。")
                .font(XSFont.caption)
                .foregroundStyle(theme.muted)
        }
        .padding(XSMetrics.s4)
        .background(theme.surface)
        .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusL, style: .continuous))
    }

    private var warnings: some View {
        HStack(alignment: .top, spacing: XSMetrics.s2) {
            Image(systemName: "exclamationmark.triangle")
                .font(.system(size: 12))
                .foregroundStyle(theme.muted)
            Text("解析结果来自第三方公开接口，请尊重原作者版权，勿用于商业用途。")
                .font(XSFont.caption)
                .foregroundStyle(theme.muted)
        }
    }

    private var idlePanel: some View {
        VStack(spacing: XSMetrics.s3) {
            Image(systemName: "square.and.arrow.down")
                .font(.system(size: 28, weight: .light))
                .foregroundStyle(theme.muted.opacity(0.7))
            Text("粘贴链接开始解析")
                .font(XSFont.body)
                .foregroundStyle(theme.inkSoft)
            Text("支持短视频、图集、实况照片与背景音乐")
                .font(XSFont.caption)
                .foregroundStyle(theme.muted)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, XSMetrics.s5)
    }

    private var recordsSection: some View {
        VStack(alignment: .leading, spacing: XSMetrics.s2) {
            XSSectionHeader(title: "最近解析", trailing: showRecords ? "收起" : "查看") {
                withAnimation { showRecords.toggle() }
            }
            if showRecords {
                VStack(spacing: 0) {
                    ForEach(app.data.records.prefix(20)) { rec in
                        Button {
                            linkText = rec.url
                            Task { await app.parse(rec.url) }
                        } label: {
                            HStack(spacing: XSMetrics.s3) {
                                Image(systemName: "clock.arrow.circlepath")
                                    .font(.system(size: 14))
                                    .foregroundStyle(theme.muted)
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(rec.title)
                                        .font(XSFont.body)
                                        .foregroundStyle(theme.ink)
                                        .lineLimit(1)
                                    Text(XSFormat.dateString(Date(timeIntervalSince1970: rec.at / 1000)))
                                        .font(XSFont.caption)
                                        .foregroundStyle(theme.muted)
                                }
                                Spacer()
                                Text("\(rec.count) 项")
                                    .font(XSFont.caption)
                                    .foregroundStyle(theme.muted)
                            }
                            .frame(minHeight: 48)
                            .contentShape(Rectangle())
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(.horizontal, XSMetrics.s4)
                .background(theme.surface)
                .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusL, style: .continuous))
            }
        }
    }

    private var bbhjCard: some View {
        Button {
            let secrets = XSSecretBox.load()
            if let url = URL(string: secrets.bbhjUrl), !secrets.bbhjUrl.isEmpty { openURL(url) }
            else if let url = URL(string: "https://www.bbhj.org/") { openURL(url) }
        } label: {
            HStack(spacing: XSMetrics.s3) {
                Image(systemName: "house.and.flag")
                    .font(.system(size: 18))
                    .foregroundStyle(theme.accent)
                    .frame(width: 28)
                VStack(alignment: .leading, spacing: 2) {
                    Text("宝贝回家")
                        .font(XSFont.bodyEmphasis)
                        .foregroundStyle(theme.ink)
                    Text("公益寻亲信息，点击查看原始寻亲页")
                        .font(XSFont.caption)
                        .foregroundStyle(theme.muted)
                        .lineLimit(1)
                }
                Spacer()
                Image(systemName: "arrow.up.right")
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(theme.muted)
            }
            .padding(XSMetrics.s4)
            .background(theme.surface)
            .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusL, style: .continuous))
        }
        .buttonStyle(.plain)
    }
}

// MARK: - 解析结果

struct ResultCard: View {
    @EnvironmentObject var app: AppStore
    @Environment(\.xsTheme) private var theme
    let result: XSParsedResult
    @Binding var savingAll: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: XSMetrics.s3) {
            HStack(alignment: .firstTextBaseline) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(result.title)
                        .font(XSFont.headline)
                        .foregroundStyle(theme.ink)
                        .lineLimit(2)
                    Text("共 \(result.items.count) 项内容")
                        .font(XSFont.caption)
                        .foregroundStyle(theme.muted)
                }
                Spacer()
                if result.items.count > 1 {
                    Button {
                        Task {
                            savingAll = true
                            for item in result.items { await app.save(item) }
                            savingAll = false
                        }
                    } label: {
                        Text(savingAll ? "保存中" : "全部保存")
                    }
                    .buttonStyle(XSTextButtonStyle())
                    .disabled(savingAll)
                }
            }
            VStack(spacing: XSMetrics.s2) {
                ForEach(result.items) { item in
                    ResultRow(item: item)
                }
            }
        }
        .padding(XSMetrics.s4)
        .background(theme.surface)
        .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusL, style: .continuous))
    }
}

struct ResultRow: View {
    @EnvironmentObject var app: AppStore
    @Environment(\.xsTheme) private var theme
    let item: XSMediaItem

    var kindLabel: String {
        switch item.kind {
        case "live": return "实况"
        case "video": return "视频"
        case "image", "cover": return "图片"
        case "music": return "音乐"
        default: return "内容"
        }
    }

    var kindIcon: String {
        switch item.kind {
        case "live": return "livephoto"
        case "video": return "play.rectangle"
        case "music": return "music.note"
        default: return "photo"
        }
    }

    var thumbURL: String {
        if !item.cover.isEmpty { return item.cover }
        return item.kind == "image" || item.kind == "cover" ? item.url : ""
    }

    var body: some View {
        VStack(alignment: .leading, spacing: XSMetrics.s2) {
            HStack(spacing: XSMetrics.s3) {
                ZStack {
                    RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous)
                        .fill(theme.surface2)
                    AsyncImage(url: URL(string: thumbURL)) { phase in
                        if let image = phase.image {
                            image.resizable().scaledToFill()
                        } else {
                            Image(systemName: kindIcon)
                                .font(.system(size: 20))
                                .foregroundStyle(theme.muted)
                        }
                    }
                    .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
                }
                .frame(width: 64, height: 64)

                VStack(alignment: .leading, spacing: 2) {
                    Text(item.title)
                        .font(XSFont.body)
                        .foregroundStyle(theme.ink)
                        .lineLimit(2)
                    HStack(spacing: XSMetrics.s2) {
                        Label(kindLabel, systemImage: kindIcon)
                            .font(XSFont.caption)
                            .foregroundStyle(theme.muted)
                        if item.kind == "music", !item.artist.isEmpty {
                            Text(item.artist)
                                .font(XSFont.caption)
                                .foregroundStyle(theme.muted)
                                .lineLimit(1)
                        }
                    }
                }
                Spacer(minLength: 0)
            }

            if app.savingItemId == item.id, let p = app.saveProgress[item.id] {
                XSProgressBar(value: p > 0 ? p : nil)
            }

            HStack(spacing: XSMetrics.s2) {
                Button {
                    Task { await app.save(item) }
                } label: {
                    HStack(spacing: XSMetrics.s2) {
                        if app.savingItemId == item.id { ProgressView().tint(theme.onAccent) }
                        Text(app.savingItemId == item.id ? "保存中" : (item.kind == "live" ? "保存实况" : "保存"))
                    }
                    .font(XSFont.bodyEmphasis)
                    .foregroundStyle(theme.onAccent)
                    .frame(minHeight: 40)
                    .padding(.horizontal, XSMetrics.s3)
                    .background(theme.accent)
                    .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
                }
                .buttonStyle(.plain)
                .disabled(app.savingItemId != nil)

                if item.kind == "live" {
                    Button {
                        var videoItem = item
                        videoItem.kind = "video"
                        videoItem.id = item.id + "-video"
                        Task { await app.save(videoItem) }
                    } label: {
                        Text("保存视频")
                            .font(XSFont.bodyEmphasis)
                            .foregroundStyle(theme.ink)
                            .frame(minHeight: 40)
                            .padding(.horizontal, XSMetrics.s3)
                            .background(theme.surface2)
                            .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
                    }
                    .buttonStyle(.plain)
                    .disabled(app.savingItemId != nil)
                }
            }
        }
        .padding(XSMetrics.s3)
        .background(theme.surface2.opacity(0.5))
        .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
    }
}

enum XSImageCodec {
    static func image(from dataURL: String) -> UIImage? {
        guard let comma = dataURL.firstIndex(of: ",") else { return nil }
        let b64 = String(dataURL[dataURL.index(after: comma)...])
        guard let data = Data(base64Encoded: b64) else { return nil }
        return UIImage(data: data)
    }

    static func dataURL(from image: UIImage, maxSide: CGFloat = 512) -> String? {
        let size = image.size
        let scale = min(1, maxSide / max(size.width, size.height))
        let target = CGSize(width: size.width * scale, height: size.height * scale)
        let renderer = UIGraphicsImageRenderer(size: target)
        let small = renderer.image { _ in image.draw(in: CGRect(origin: .zero, size: target)) }
        guard let data = small.jpegData(compressionQuality: 0.8) else { return nil }
        return "data:image/jpeg;base64," + data.base64EncodedString()
    }
}
