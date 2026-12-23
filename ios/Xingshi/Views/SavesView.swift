import SwiftUI
import UIKit

struct SavesView: View {
    @EnvironmentObject var app: AppStore
    @Environment(\.xsTheme) private var theme
    @State private var pendingDelete: XSSaveEntry?

    private var filtered: [XSSaveEntry] {
        let list = app.data.saves.sorted { $0.savedAt > $1.savedAt }
        if app.saveCategory == "all" { return list }
        if app.saveCategory == "image" {
            return list.filter { $0.kind == "image" || $0.kind == "cover" }
        }
        return list.filter { $0.kind == app.saveCategory }
    }

    private var totalSize: Int64 { app.data.saves.reduce(0) { $0 + $1.size } }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: XSMetrics.s4) {
                header
                categoryBar
                if filtered.isEmpty {
                    XSEmptyState(
                        icon: "tray",
                        text: app.data.saves.isEmpty ? "还没有保存的内容" : "这个分类下暂无内容",
                        hint: app.data.saves.isEmpty ? "在解析页点击保存后，会出现在这里" : nil
                    )
                } else {
                    VStack(spacing: XSMetrics.s2) {
                        ForEach(filtered) { entry in
                            SaveRow(entry: entry) { pendingDelete = entry }
                        }
                    }
                }
                Text("已保存的内容同时写入应用沙盒与系统相册；删除这里的记录不会删除相册中的副本。")
                    .font(XSFont.caption)
                    .foregroundStyle(theme.muted)
            }
            .padding(.horizontal, XSMetrics.page)
            .padding(.top, XSMetrics.s3)
            .padding(.bottom, XSMetrics.s6)
        }
        .background(theme.bg.ignoresSafeArea())
        .alert("删除这条保存记录？", isPresented: Binding(
            get: { pendingDelete != nil },
            set: { if !$0 { pendingDelete = nil } }
        )) {
            Button("取消", role: .cancel) { pendingDelete = nil }
            Button("删除", role: .destructive) {
                if let entry = pendingDelete {
                    app.deleteSave(entry)
                    pendingDelete = nil
                }
            }
        } message: {
            Text(pendingDelete?.title ?? "")
        }
    }

    private var header: some View {
        HStack(alignment: .firstTextBaseline) {
            VStack(alignment: .leading, spacing: 4) {
                Text("已保存")
                    .font(XSFont.title)
                    .foregroundStyle(theme.ink)
                Text("\(app.data.saves.count) 项 · 占用 \(XSFormat.bytes(totalSize))")
                    .font(XSFont.caption)
                    .foregroundStyle(theme.muted)
            }
            Spacer()
        }
    }

    private var categoryBar: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: XSMetrics.s2) {
                ForEach(XSConstants.saveCategories, id: \.key) { cat in
                    XSChip(title: cat.name, selected: app.saveCategory == cat.key) {
                        app.saveCategory = cat.key
                    }
                }
            }
            .padding(.vertical, 2)
        }
    }
}

private struct SaveRow: View {
    @EnvironmentObject var app: AppStore
    @Environment(\.xsTheme) private var theme
    let entry: XSSaveEntry
    var onDelete: () -> Void

    private var kindLabel: String {
        switch entry.kind {
        case "video": return "视频"
        case "live": return "实况"
        case "music": return "音乐"
        default: return "图片"
        }
    }

    private var kindIcon: String {
        switch entry.kind {
        case "video": return "play.rectangle"
        case "live": return "livephoto"
        case "music": return "music.note"
        default: return "photo"
        }
    }

    var body: some View {
        HStack(spacing: XSMetrics.s3) {
            ZStack {
                RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous)
                    .fill(theme.surface2)
                Image(systemName: kindIcon)
                    .font(.system(size: 18))
                    .foregroundStyle(theme.accent)
            }
            .frame(width: 48, height: 48)

            VStack(alignment: .leading, spacing: 2) {
                Text(entry.title)
                    .font(XSFont.body)
                    .foregroundStyle(theme.ink)
                    .lineLimit(1)
                HStack(spacing: XSMetrics.s2) {
                    Text(kindLabel)
                    Text("·")
                    Text(XSFormat.bytes(entry.size))
                    if entry.duration > 0 {
                        Text("·")
                        Text(XSFormat.duration(entry.duration))
                    }
                    if entry.inPhotos {
                        Image(systemName: "checkmark.circle")
                    }
                }
                .font(XSFont.caption)
                .foregroundStyle(theme.muted)
                .lineLimit(1)
            }
            Spacer(minLength: 0)

            let fileURL = app.saveFileURL(entry)
            if FileManager.default.fileExists(atPath: fileURL.path) {
                ShareLink(item: fileURL) {
                    Image(systemName: "square.and.arrow.up")
                        .font(.system(size: 16))
                        .foregroundStyle(theme.inkSoft)
                        .frame(width: 40, height: 44)
                }
                .buttonStyle(.plain)
            }
            Button(action: onDelete) {
                Image(systemName: "trash")
                    .font(.system(size: 15))
                    .foregroundStyle(theme.muted)
                    .frame(width: 40, height: 44)
            }
            .buttonStyle(.plain)
        }
        .padding(.horizontal, XSMetrics.s3)
        .padding(.vertical, XSMetrics.s2)
        .background(theme.surface)
        .clipShape(RoundedRectangle(cornerRadius: XSMetrics.radiusM, style: .continuous))
    }
}
