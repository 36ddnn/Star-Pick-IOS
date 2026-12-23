import SwiftUI

struct MaterialView: View {
    @EnvironmentObject var app: AppStore
    @EnvironmentObject var music: MusicStore
    @Environment(\.xsTheme) private var theme
    var onOpenPlayer: () -> Void

    private let categories: [(key: String, name: String)] = [
        ("all", "全部"), ("live", "实况"), ("multi-live", "多图实况"), ("video", "视频"), ("image", "图片")
    ]

    private var columns: [GridItem] {
        let count = max(2, min(app.materialColumns, 4))
        return Array(repeating: GridItem(.flexible(), spacing: XSMetrics.s2, alignment: .top), count: count)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: XSMetrics.s4) {
                header
                searchField
                tabBar
                categoryBar
                if app.materialLoading && app.filteredMaterial.isEmpty {
                    ProgressView()
                        .tint(theme.accent)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, XSMetrics.s6)
                } else if app.filteredMaterial.isEmpty {
                    XSEmptyState(icon: "square.grid.2x2", text: "暂无符合条件的素材", hint: "换个分类或稍后刷新")
                } else {
                    LazyVGrid(columns: columns, spacing: XSMetrics.s3) {
                        ForEach(app.filteredMaterial) { item in
                            MaterialCard(item: item)
                        }
                    }
                }
                Text("素材聚合自公开分享页，跳转后请注意甄别来源。")
                    .font(XSFont.caption)
                    .foregroundStyle(theme.muted)
            }
            .padding(.horizontal, XSMetrics.page)
            .padding(.top, XSMetrics.s3)
            .padding(.bottom, XSMetrics.s6)
        }
        .background(theme.bg.ignoresSafeArea())
        .refreshable {
            await app.reloadMaterial()
        }
    }

    private var materialHeading: String {
        let heading = app.data.materialMeta["heading"] ?? ""
        return heading.isEmpty ? "素材" : heading
    }

    private var header: some View {
        HStack(alignment: .firstTextBaseline) {
            VStack(alignment: .leading, spacing: 4) {
                Text(materialHeading)
                    .font(XSFont.title)
                    .foregroundStyle(theme.ink)
                if let sub = app.data.materialMeta["subheading"], !sub.isEmpty {
                    Text(sub)
                        .font(XSFont.caption)
                        .foregroundStyle(theme.muted)
                }
            }
            Spacer()
            Button {
                Task { await app.reloadMaterial() }
            } label: {
                Image(systemName: "arrow.clockwise")
                    .font(.system(size: 16))
                    .foregroundStyle(theme.inkSoft)
                    .frame(width: 40, height: 40)
            }
            .buttonStyle(.plain)
            .disabled(app.materialLoading)
            .accessibilityLabel("刷新素材")
        }
    }

    private var searchField: some View {
        HStack(spacing: XSMetrics.s2) {
            Image(systemName: "magnifyingglass")
                .font(.system(size: 15))
                .foregroundStyle(theme.muted)
            TextField("搜索素材标题或链接", text: $app.materialQuery)
                .font(XSFont.body)
                .foregroundStyle(theme.ink)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
            if !app.materialQuery.isEmpty {
                Button {
                    app.materialQuery = ""
                } label: {
                    Image(systemName: "xmark.circle.fill")
                        .foregroundStyle(theme.muted)
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.horizontal, XSMetrics.s3)
        .frame(minHeight: 46)
        .background(theme.surface)
        .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
    }

    private var tabBar: some View {
        HStack(spacing: XSMetrics.s2) {
            XSChip(title: "精选", selected: app.materialTab == "featured", icon: "star") {
                app.materialTab = "featured"
            }
            XSChip(title: "最新", selected: app.materialTab == "latest", icon: "clock") {
                app.materialTab = "latest"
            }
            Spacer()
            Button {
                app.materialColumns = app.materialColumns >= 3 ? 2 : app.materialColumns + 1
            } label: {
                Image(systemName: app.materialColumns >= 3 ? "square.grid.2x2" : "square.grid.3x3")
                    .font(.system(size: 15))
                    .foregroundStyle(theme.inkSoft)
                    .frame(width: 36, height: 36)
            }
            .buttonStyle(.plain)
            .accessibilityLabel("切换每行显示数量")
        }
    }

    private var categoryBar: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: XSMetrics.s2) {
                ForEach(categories, id: \.key) { cat in
                    XSChip(title: cat.name, selected: app.materialCategory == cat.key) {
                        app.materialCategory = cat.key
                    }
                }
            }
            .padding(.vertical, 2)
        }
    }
}

private struct MaterialCard: View {
    @EnvironmentObject var app: AppStore
    @Environment(\.xsTheme) private var theme
    @Environment(\.openURL) private var openURL
    let item: XSMaterialItem

    private var typeLabel: String {
        switch item.type {
        case "live": return "实况"
        case "multi-live": return "多图实况"
        case "video": return "视频"
        case "image": return "图片"
        default: return "分享"
        }
    }

    private var previewURL: URL? {
        if !item.preview.isEmpty { return URL(string: item.preview) }
        return nil
    }

    var body: some View {
        Button {
            if let url = URL(string: item.link), !item.link.isEmpty { openURL(url) }
        } label: {
            VStack(alignment: .leading, spacing: XSMetrics.s2) {
                ZStack {
                    Rectangle().fill(theme.surface2)
                    if let url = previewURL {
                        AsyncImage(url: url) { phase in
                            if let image = phase.image {
                                image.resizable().scaledToFill()
                            } else {
                                Image(systemName: iconName)
                                    .font(.system(size: 24, weight: .light))
                                    .foregroundStyle(theme.muted.opacity(0.7))
                            }
                        }
                    } else {
                        Image(systemName: iconName)
                            .font(.system(size: 24, weight: .light))
                            .foregroundStyle(theme.muted.opacity(0.7))
                    }
                }
                .frame(height: 132)
                .clipped()

                VStack(alignment: .leading, spacing: 4) {
                    Text(item.title.isEmpty ? "未命名素材" : item.title)
                        .font(XSFont.body)
                        .foregroundStyle(theme.ink)
                        .lineLimit(2)
                        .multilineTextAlignment(.leading)
                    HStack(spacing: XSMetrics.s1) {
                        Text(typeLabel)
                        if !item.nickname.isEmpty {
                            Text("·")
                            Text(item.nickname)
                                .lineLimit(1)
                        }
                    }
                    .font(XSFont.caption)
                    .foregroundStyle(theme.muted)
                }
                .padding(.horizontal, XSMetrics.s2)
                .padding(.bottom, XSMetrics.s3)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(theme.surface)
            .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusL, style: .continuous))
        }
        .buttonStyle(.plain)
    }

    private var iconName: String {
        switch item.type {
        case "video": return "play.rectangle"
        case "live", "multi-live": return "livephoto"
        case "image": return "photo"
        default: return "link"
        }
    }
}
