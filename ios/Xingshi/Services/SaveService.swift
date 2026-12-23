import Foundation
import Photos
import UIKit

enum XSPaths {
    static var documents: URL {
        FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
    }
    static var savedDir: URL {
        let d = documents.appendingPathComponent("Saved", isDirectory: true)
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }
    static var cacheDir: URL {
        let d = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0].appendingPathComponent("Xingshi", isDirectory: true)
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }
    static var dataFile: URL { documents.appendingPathComponent("xingshi-data.json") }
    static var tmpDir: URL {
        let d = cacheDir.appendingPathComponent("tmp", isDirectory: true)
        try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true)
        return d
    }
}

/// 保存到 App 沙盒 + 系统相册（PhotoKit）。
enum XSSaveService {
    // MARK: 权限
    static func photoAuthStatus() -> PHAuthorizationStatus {
        PHPhotoLibrary.authorizationStatus(for: .addOnly)
    }

    static func requestPhotoAccess() async -> Bool {
        let status = PHPhotoLibrary.authorizationStatus(for: .addOnly)
        if status == .authorized || status == .limited { return true }
        if status == .denied || status == .restricted { return false }
        return await withCheckedContinuation { cont in
            PHPhotoLibrary.requestAuthorization(for: .addOnly) { s in
                cont.resume(returning: s == .authorized || s == .limited)
            }
        }
    }

    // MARK: 相簿
    private static func album(named title: String) -> PHAssetCollection? {
        let opts = PHFetchOptions()
        opts.predicate = NSPredicate(format: "title = %@", title)
        let fetched = PHAssetCollection.fetchAssetCollections(with: .album, subtype: .albumRegular, options: opts)
        return fetched.firstObject
    }

    private static func ensureAlbum(title: String, completion: @escaping (PHAssetCollection?) -> Void) {
        if let existing = album(named: title) { completion(existing); return }
        var placeholder: PHObjectPlaceholder?
        PHPhotoLibrary.shared().performChanges({
            let req = PHAssetCollectionChangeRequest.creationRequestForAssetCollection(withTitle: title)
            placeholder = req.placeholderForCreatedAssetCollection
        }, completionHandler: { ok, _ in
            if ok, let id = placeholder?.localIdentifier,
               let coll = PHAssetCollection.fetchAssetCollections(withLocalIdentifiers: [id], options: nil).firstObject {
                completion(coll)
            } else {
                completion(nil)
            }
        })
    }

    // MARK: 写入
    /// 写图片到相册指定相簿。
    static func saveImageToPhotos(data: Data) async throws {
        guard await requestPhotoAccess() else { throw XSError.permission("未获得相册写入权限，可在系统设置中允许「星拾取图」添加照片") }
        let albumTitle = "星拾取图"
        var createdID: String?
        try await PHPhotoLibrary.shared().performChanges {
            let req = PHAssetCreationRequest.forAsset()
            let opts = PHAssetResourceCreationOptions()
            opts.originalFilename = "xingshi-\(Int(Date().timeIntervalSince1970)).jpg"
            req.addResource(with: .photo, data: data, options: opts)
            createdID = req.placeholderForCreatedAsset?.localIdentifier
        }
        if let existing = album(named: albumTitle) {
            try? await PHPhotoLibrary.shared().performChanges {
                guard let id = createdID, let asset = PHAsset.fetchAssets(withLocalIdentifiers: [id], options: nil).firstObject,
                      let change = PHAssetCollectionChangeRequest(for: existing) else { return }
                change.addAssets([asset] as NSArray)
            }
        } else {
            // 首次：创建相簿后把刚保存的照片加入
            try? await PHPhotoLibrary.shared().performChanges {
                let albumReq = PHAssetCollectionChangeRequest.creationRequestForAssetCollection(withTitle: albumTitle)
                if let id = createdID, let asset = PHAsset.fetchAssets(withLocalIdentifiers: [id], options: nil).firstObject {
                    albumReq.addAssets([asset] as NSArray)
                }
            }
        }
    }

    /// 写视频到相册指定相簿。
    static func saveVideoToPhotos(fileURL: URL) async throws {
        guard await requestPhotoAccess() else { throw XSError.permission("未获得相册写入权限，可在系统设置中允许「星拾取图」添加照片") }
        let albumTitle = "星拾取图"
        var createdID: String?
        try await PHPhotoLibrary.shared().performChanges {
            let req = PHAssetCreationRequest.forAsset()
            let opts = PHAssetResourceCreationOptions()
            opts.shouldMoveFile = false
            req.addResource(with: .video, fileURL: fileURL, options: opts)
            createdID = req.placeholderForCreatedAsset?.localIdentifier
        }
        if let existing = album(named: albumTitle) {
            try? await PHPhotoLibrary.shared().performChanges {
                guard let id = createdID, let asset = PHAsset.fetchAssets(withLocalIdentifiers: [id], options: nil).firstObject,
                      let change = PHAssetCollectionChangeRequest(for: existing) else { return }
                change.addAssets([asset] as NSArray)
            }
        } else {
            try? await PHPhotoLibrary.shared().performChanges {
                let albumReq = PHAssetCollectionChangeRequest.creationRequestForAssetCollection(withTitle: albumTitle)
                if let id = createdID, let asset = PHAsset.fetchAssets(withLocalIdentifiers: [id], options: nil).firstObject {
                    albumReq.addAssets([asset] as NSArray)
                }
            }
        }
    }

    /// 配对图片 + 视频生成实况照片（Live Photo）。
    static func saveLivePhotoToPhotos(imageURL: URL, videoURL: URL) async throws {
        guard await requestPhotoAccess() else { throw XSError.permission("未获得相册写入权限，可在系统设置中允许「星拾取图」添加照片") }
        let albumTitle = "星拾取图"
        var createdID: String?
        try await PHPhotoLibrary.shared().performChanges {
            let req = PHAssetCreationRequest.forAsset()
            let o1 = PHAssetResourceCreationOptions()
            o1.originalFilename = "xingshi-live-\(Int(Date().timeIntervalSince1970)).jpg"
            let o2 = PHAssetResourceCreationOptions()
            o2.originalFilename = "xingshi-live-\(Int(Date().timeIntervalSince1970)).mov"
            req.addResource(with: .photo, fileURL: imageURL, options: o1)
            req.addResource(with: .video, fileURL: videoURL, options: o2)
            createdID = req.placeholderForCreatedAsset?.localIdentifier
        }
        if let existing = album(named: albumTitle) {
            try? await PHPhotoLibrary.shared().performChanges {
                guard let id = createdID, let asset = PHAsset.fetchAssets(withLocalIdentifiers: [id], options: nil).firstObject,
                      let change = PHAssetCollectionChangeRequest(for: existing) else { return }
                change.addAssets([asset] as NSArray)
            }
        } else {
            try? await PHPhotoLibrary.shared().performChanges {
                let albumReq = PHAssetCollectionChangeRequest.creationRequestForAssetCollection(withTitle: albumTitle)
                if let id = createdID, let asset = PHAsset.fetchAssets(withLocalIdentifiers: [id], options: nil).firstObject {
                    albumReq.addAssets([asset] as NSArray)
                }
            }
        }
    }

    // MARK: 文件
    static func fileExtension(for url: String, fallback: String = "bin") -> String {
        guard let u = URL(string: url) else { return fallback }
        let ext = u.pathExtension.lowercased()
        if ext.isEmpty || ext.count > 5 { return fallback }
        return ext
    }

    /// 下载远程媒体到 Saved 目录，返回本地文件 URL。
    static func downloadToSaved(url: String, id: String, fallbackExt: String, onProgress: (@Sendable (Double) -> Void)? = nil) async throws -> URL {
        let ext = fileExtension(for: url, fallback: fallbackExt)
        let dest = XSPaths.savedDir.appendingPathComponent("\(id).\(ext)")
        let tmp = XSPaths.tmpDir.appendingPathComponent("download-\(id).part")
        if FileManager.default.fileExists(atPath: dest.path) { return dest }
        try await XSHTTP.download(url: url, to: tmp, timeout: 600) { received, total in
            if total > 0 { onProgress?(Double(received) / Double(total)) }
        }
        do {
            if FileManager.default.fileExists(atPath: dest.path) { try FileManager.default.removeItem(at: dest) }
            try FileManager.default.moveItem(at: tmp, to: dest)
        } catch {
            throw XSError.storage("写入文件失败：\(error.localizedDescription)")
        }
        return dest
    }
}
