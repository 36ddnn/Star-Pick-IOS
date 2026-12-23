# 星拾 iOS 版

原生 SwiftUI 重写版，功能对齐仓库根目录的 Android 网页壳版本（1.4.7 / 393）。界面采用中性色 + 单一强调色、无边框、4/8/12/16/24/32 间距与 6/10/16 圆角，与 Android 版共用同一套设计规则。

## 环境

- macOS 14+，Xcode 15+（工程使用 Xcode 15 的 `PBXFileSystemSynchronizedRootGroup`，自动收录 `Xingshi/` 下新增的 Swift 文件，无需手工维护文件列表）
- iOS 17.0+ 真机或模拟器
- Bundle ID：`com.xingshiqutu.wyyl`，版本 1.4.7（393）

## 运行

1. 双击 `ios/Xingshi.xcodeproj`。
2. 在 Xingshi target 的 Signing & Capabilities 里选择自己的 Team（工程里 `DEVELOPMENT_TEAM` 为空）。
3. 选择模拟器或真机直接 Run。真机保存视频/实况到相册需要授予「照片」权限；应用切到后台播放音乐需要真机（模拟器无后台音频）。

## 云构建（已跑通）

交付环境是 Windows，没有 Xcode / Swift 编译器。已通过 GitHub Actions 的 macOS 15 Intel 托管机用 Xcode 16.4 完成无签名归档，生成 `output/xingshi-1.4.7-393-unsigned.ipa`（仅表示编译、链接、打包通过，尚未真机运行验证）。

- 工作流：`.github/workflows/ios-ipa.yml`（`workflow_dispatch` 或推送 `ios/**` 触发），产物为未签名 IPA 与 SHA-256 两个 artifact。
- 托管机排队期间若未分配到机器会被取消；`.github/workflows/requeue-ios-ipa.yml` 仅在“任务从未分配到 runner、也没有执行任何步骤”时自动重跑，不会掩盖真正的编译错误。
- 未签名 IPA 不能直接装到未越狱 iPhone：需要 Mac 上用 Xcode 打开本工程、选择自己的 Team 后 Run，或用开发者证书对归档重新签名。个人免费 Team 的签名 7 天有效。

## 目录

```
ios/Xingshi/
  App/XingshiApp.swift      入口，注入 AppStore / MusicStore
  App/AppStore.swift        全局状态、持久化、解析/保存/素材/公告/缓存
  Models/AppData.swift      全部 Codable 数据模型与默认值
  Music/MusicStore.swift    AVPlayer 播放、歌词解析、歌单与在线搜索
  Services/XSHTTP.swift     通用 HTTP 封装（超时、超时包装、JSON 解码）
  Services/XSLog.swift      日志（@Observable，写入 Documents/xingshi-log.txt）
  Services/SecretBox.swift  用 CryptoKit 解密 Resources/secrets.dat
  Services/ParseService.swift  解析站点账号/点数/解析、结果构建、分享页抓取、音乐解析
  Services/SaveService.swift   保存到相册、相册权限、实况照片、文件下载
  Services/Utilities.swift  路径、文本/链接工具、图片编解码、JSON 便捷方法
  Design/DesignSystem.swift 主题 / 字体 / 间距 / 组件（XSChip 等）
  Views/HomeView.swift      解析主页：链接/文字解析、结果预览、保存、近 100 条记录
  Views/MaterialView.swift  每日素材聚合页（分类、搜索、列数切换）
  Views/MusicHomeView.swift 音乐页：歌单、搜索、播放列表
  Views/PlayerView.swift    播放器：封面、进度、歌词、音量、歌词编辑
  Views/SavesView.swift     已保存内容、分享、删除
  Views/SettingsView.swift  设置首页、头像/背景、跳转与开关
  Views/SettingsPages.swift 功能开关、API 账号、保存、音乐/歌词/搜索设置、缓存
  Views/ThemeAppearanceView.swift 深浅色与 10 种强调色
  Views/RootView.swift      TabView、全局 Toast、加载浮层、迷你播放条
  Views/AboutView.swift     关于、版本、检查更新
  Resources/secrets.dat     与 Android 版同源的解析接口配置（AES-GCM 加密封装）
  Resources/PrivacyInfo.xcprivacy
```

`ios/Info.plist` 位于工程目录（不在同步资源目录内）以避免与资源拷贝冲突。

## 与 Android 版的差异

- 没有 Android 的「设备投放 / 定时播放 / 通知栏控制 / 桌面歌词」等原生壳能力；iOS 端用系统 `MPNowPlayingInfoCenter` + `MPRemoteCommandCenter` 提供锁屏/控制中心的播放控制。
- 「检查更新」只会跳转 Gitee 页面下载 APK / 查看说明，iOS 端不会自动安装 APK。
- 解析、素材、公告仍走原站的远程接口（`adm.json`、`material.json`、`parse` API 等），需要设备能访问对应域名。
- 为了让 HTTP 媒体直链可下载，Info.plist 保留了 `NSAllowsArbitraryLoads`；上架 App Store 前可按审核要求收紧。
