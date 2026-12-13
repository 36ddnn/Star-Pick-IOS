<div align="center">

# 星拾

<img src="ic_launcher.png" width="128" />

![版本](https://img.shields.io/badge/版本-1.4.1-2f6bff?style=flat-square)
![平台](https://img.shields.io/badge/Android-7.0%2B-3ddc84?style=flat-square)
![体积](https://img.shields.io/badge/安装包-约%201.85%20MB-6b6f76?style=flat-square)
![语言](https://img.shields.io/badge/Java%20%2B%20WebView-原生-b07219?style=flat-square)

**短视频解析，外加一个能听歌的本地播放器**

[特性](#特性) · [快速开始](#快速开始) · [使用指南](#使用指南) · [项目结构](#项目结构) · [常见问题](#常见问题)· [立即下载](#下载)

</div>

---
<div align="center">

# 版本选择
[![Windows](https://img.shields.io/badge/Windows-EXE-blue?style=for-the-badge)](https://gitee.com/dingyiyun/star-pick-pc)
[![Android](https://img.shields.io/badge/Android-APK(当前)-green?style=for-the-badge)](https://gitee.com/dingyiyun/Star-Pick)


</div>

<div align="center">

## 下载
[![下载](https://img.shields.io/badge/下载-最新版-28a745?style=for-the-badge)](https://gitee.com/dingyiyun/Star-Pick/raw/master/xingshiqutu-1.4.1.apk)
[![发行版](https://img.shields.io/badge/发行版-Release-25b364?style=for-the-badge)](https://gitee.com/dingyiyun/Star-Pick/releases/tag/v1.4.1)
[![Android](https://img.shields.io/badge/下载-APK-green?style=for-the-badge)](https://gitee.com/dingyiyun/Star-Pick/releases/download/v1.4.1/xingshiqutu-1.4.1.apk)

</div>


## 这是什么

一个装在安卓手机上的短视频解析工具，顺手把音乐也做了。

贴一条短视频链接，出来的是去水印的视频、图集或者实况照片，可以逐项保存到相册；带字幕的视频还能开启「字幕解析」，把口播文案按句切好、一键复制。解析页底部留了一块公益位，滚动展示「宝贝回家」的寻亲信息。

音乐是另一半：本地音频、在线搜索、播放列表与歌单、歌词滚动与 K 歌、封面样式、频谱、EQ、缓存与桌面歌词都在。播放页偶尔会飘出一张网易云热评卡片，纯当消遣。

界面是原生壳 + WebView 承载的纯 HTML / CSS / JavaScript，没有框架、没有打包器，改完 `web/` 重新打一次 APK 就生效。

## 特性

-  **短视频解析** - 抖音、快手等常见分享链接，出视频、图集、实况，按项勾选保存
-  **字幕解析** - 自己填 API Key，提取视频字幕文案，按句分段，支持一键复制与分段复制
-  **宝贝回家** - 解析页底部的公益版块，随机一条走失 / 寻亲信息，整卡可点开原始寻亲页
-  **在线音乐搜索** - 六个平台可切，一次出 30 首，「查看更多」接着翻，还能整批「全部播放」
-  **本地播放器** - 播放列表、多歌单、最近播放、缓存上限，本地音频缺封面 / 歌词会自动补齐
-  **歌词两种模式** - 滚动按当前句居中、行数可选；K 歌固定两行、逐字唱亮，另有桌面歌词
-  **外观可调** - 液态玻璃等九套主题配色、明暗跟随系统、方形 / 圆形 / 全屏 / 黑胶四种封面
-  **简体 / 繁体** - 设置里一键切换，界面文案与歌词一起换
-  **在线更新** - 启动检查 `latest.json`，比版本号、校验体积与 SHA-256 后安装

## 快速开始

### 前置要求

- Windows（构建脚本是 PowerShell）
- JDK 17
- Android SDK：Platform 35、Build-Tools 35.0.1（含 `aapt2`、`zipalign`、`d8`、`apksigner`）

### 构建

```powershell
# 在仓库根目录执行，脚本会自动探测 SDK / JDK
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\build_apk.ps1"

# 产物：
#   output\xingshiqutu-1.4.1.apk      安装包本体
```

构建会把 `web/` 整个复制进 `android/assets/www` 再打包，所以改界面也必须重新构建，已安装的包不会自己变。

### 发版

```powershell
# 1. 改 web/js/app.js 的 APP_VERSION_CODE 与 CHANGELOG，以及 latest.json
# 2. 同步 README（两份内容一致）
node scripts\make_readme.mjs

# 3. 生成 output\发行版本\（APK + 更新日志，直接上传仓库）
pwsh -NoProfile -ExecutionPolicy Bypass -File "scripts\build_release.ps1"
```

### 安装

```bash
adb install -r "output\xingshiqutu-1.4.1.apk"
```

或者把 APK 拷进手机点开安装，允许「安装未知来源应用」即可。

## 使用指南

1. **解析** - 首页贴链接，点「开始解析」；出结果后逐项勾选，点保存进相册（`DCIM/星拾取图`）。
2. **字幕** - 解析卡片右上角的下拉切到「字幕解析」，填一次 API Key（本地保存），按钮会变成「提取字幕」。
3. **保存页** - 列出已保存的作品，可打开、查看目录、删除。
4. **音乐** - 底部「音乐」进入播放页；「列表」管歌单，「搜索」找歌，播放页「更多」里是封面、定时、频谱、歌词、桌面歌词等设置。
5. **设置** - 主题外观、软件语言、解析设置、功能设置、授权与更新都在这里。

## 权限说明

| 权限 | 用途 |
| --- | --- |
| 网络 / 网络状态 | 解析接口、在线音乐与在线更新 |
| 读写存储 | 保存视频、图集到相册，导入本地音频与数据包 |
| 悬浮窗 | 桌面歌词悬浮显示 |
| 通知 | 后台播放与缓存进度提示 |
| 前台服务（媒体播放） | 息屏继续放歌 |
| 请求安装包 | 在线更新时安装新版本 |
| 振动 / 音频设置 | 点击反馈与音量增益 |

存储、悬浮窗、通知都会先弹系统授权框，拒绝时对应功能降级，不会崩。

## 技术栈

- **客户端**：Android 原生（Java），单 Activity + WebView，`MainActivity` 里集中了 iOS 风格的 JS 桥
- **界面**：`web/` 下的纯 HTML / CSS / JavaScript，无框架、无构建
- **音乐**：原生 `MediaPlayer` 为主，频谱、EQ、音效、歌词解析都在 Java 侧
- **构建**：PowerShell 直接调用 SDK 工具链，不依赖 Gradle

## 项目结构

```
xingshi/
├── web/                          # 界面源码（改这里也要重建 APK）
│   ├── index.html
│   ├── css/app.css
│   ├── js/app.js                 # 全部页面逻辑、CHANGELOG、版本号
│   ├── js/mock-native.js         # 只在浏览器里跑页面用，不进正式包
│   └── icons/
├── android/
│   ├── AndroidManifest.xml
│   ├── src/com/xingshiqutu/wyyl/ # MainActivity（桥与权限）、BrowserActivity 等
│   ├── res/                      # 图标、字符串
│   └── assets/www/               # 构建时由 web/ 复制进来
├── scripts/
│   ├── build_apk.ps1             # 出安装包
│   ├── build_release.ps1         # 出 output\发行版本\（APK + 更新日志）
│   ├── make_readme.mjs           # 生成两份 README
│   └── git_snapshot.ps1          # 本地提交
├── output/                       # 每次发版的交付物
│   ├── xingshiqutu-1.4.1.apk
│   ├── 发行版本/                  # 直接上传仓库
│   │   ├── xingshiqutu-1.4.1.apk
│   │   └── 更新日志-1.4.1.md
│   ├── latest.json
│   └── README.md
├── latest.json                   # 版本与下载信息
├── AGENTS.md                     # 本仓库的执行准则
└── 交接说明.md                    # 每轮工作的交接记录
```

## 本版更新

**【新增】**
- 「宝贝回家」公益寻亲版块上线：解析页底部随机展示一条走失 / 寻亲信息，整张卡片可点开原始寻亲页
- 解析页新增「字幕解析」模式：自己填 API Key 即可提取视频字幕，按句分段、可一键或分段复制
- 在线搜索一次 30 首，底部「查看更多」继续翻；搜索结果与在线歌单详情页都能「全部播放」

**【优化】**
- 网易云乐评只在播放页出现，改成深色卡片，每 3 到 12 秒翻一张、最多叠三张
- 没有封面或歌词的歌会自动去平台补齐，找不到隔 10 分钟再试

**【修复】**
- 修好繁体界面反复闪烁、歌词页播放按钮点不动、在线歌单详情为空、歌单超 40 首丢歌、平台与播放来源选择重启丢失等问题

**【其他】**
- 星拾 Windows 端已上架，可在 https://gitee.com/dingyiyun/star-pick-pc 下载

## 常见问题

**Q：解析失败怎么办？**
A：先确认链接是不是完整的分享链接；接口偶发超时会提示「解析失败」，点「重新尝试」再来一次通常就好。

**Q：字幕解析一直提示要填 Key？**
A：这个接口是付费的，需要自己的 API Key。填一次会存在本地，切回「默认模式」不影响普通解析。

**Q：保存的视频在哪？**
A：相册的 `DCIM/星拾取图` 目录，也可以在「保存」页直接打开或查看目录。

**Q：在线音乐搜不到 / 放不了？**
A：先看播放来源选的是「音乐平台」还是导入的配置；平台接口异常时会标「平台暂时不可用」，换个平台或等一会儿再试。

**Q：需要 root 吗？**
A：不需要。所有文件都在应用私有目录与相册目录里。

## 反馈与联系

用着别扭、或者想要什么功能，欢迎在仓库提 Issue，或从设置页的「关注公众号」找到我。

- 提交 [Issue](../../issues)
- 星拾 Windows 端：[star-pick-pc](https://gitee.com/dingyiyun/star-pick-pc)

## 许可证

本项目未附带开源许可证，默认保留所有权利。个人学习与自用无限制；如需商用、二次分发或集成进你自己的产品，请先联系作者取得授权。

---

<div align="center">

如果这个项目对你有帮助，欢迎点个 ⭐ Star

Made with ♥ by 无忧易连

</div>
