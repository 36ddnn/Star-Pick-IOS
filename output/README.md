# 星拾取图

gitee.com/dingyiyun/Star-Pick 
复制上方链接在浏览器打开。

当前版本：V.1.4.1

浏览器状态下，点击[立即下载](https://gitee.com/dingyiyun/Star-Pick/raw/master/xingshiqutu-1.4.1.apk)

1.4.1更新日志：
**【新增】**
- 解析页「字幕解析」模式重做：接口换成短视频文案提取接口，API Key 由用户自己填写并本地保存，未填 Key 会提示；字幕模式下会显示付费说明与「进入微信群」按钮（点开是群二维码），提取结果按句分段显示，支持一键复制、分段复制
- 在线搜索结果一次显示 30 首，底部「查看更多」继续翻下 30 首、可以连点累加，翻到底提示没有更多
- 搜索结果头部和在线歌单详情页加了「全部播放」，点一下把当前这批歌整批加进播放列表并从第一首开始播

**【修复】**
- 修好选繁体后界面在简体与繁体之间反复闪烁的问题
- 歌词页改成纯净全屏：底部标签栏和右下角回到顶部按钮不再压在上面，收起歌词后自动复原
- 网易云乐评卡片换成深色底白字，单张停留时间改成 30 秒
- 播放没有封面（显示默认图标）或没有歌词的歌曲时，会自动用歌名 + 歌手去平台上找一条最接近的，把封面转成图片数据、歌词存进本地记录，下次播放直接就有；找不到会隔 10 分钟再试，不会反复请求

**【优化】**
- 「宝贝回家」整张卡片都能点，用应用内置浏览器打开原始寻亲页面，右上角刷新仍只换一条信息

**【新增】**
- 解析页底部加了「宝贝回家」公益寻亲版块，随机展示一条走失 / 寻亲信息，点右上角刷新换一条，点「查看原始信息」可跳原页
- 该版块只在没有解析结果时出现，一旦出结果就整块让位；每次进解析页都重新在线获取，本机不保存任何记录

**【修复】**
- 修复播放列表超过 40 首后重启会丢掉新加歌曲的问题，加满时会明确提示，不再静默丢歌
- 修复删掉中间歌曲后再添加，新歌可能与已有歌曲行号重复、列表顺序抖动的问题
- 修复部分 Android 11 老机型上用户协议弹窗被顶出屏幕、点不到「同意并继续」的问题
- 修复打开抽屉时底部标签栏压住抽屉最后几行、吞掉底部点击并且会误触切页的问题
- 保存视频时服务器不返回文件大小时也能看到已下载体积，下载异常不再一直停在 0%

**【优化】**
- 在线搜索的平台接口异常时显示「平台暂时不可用」，不再显示成「没有找到歌曲」
- 平台选择处会标记当前不可用的平台，接口恢复后自动清除
- 抽屉里有可切换的控件时（歌词模式、EQ 等），高度会重新测量，不再留空白或被切掉
- 修复部分在线平台歌名 / 歌手里出现「\\u0026」这类转义字面量、直接显示成怪字符的问题
- 播放列表页和音乐搜索页也显示迷你播放条，翻歌、搜歌时能直接暂停或继续
- 搜索栏重排：搜索按钮改为跟随主题配色的图标按钮，搜索平台与播放来源收进左侧一颗按钮，点开即可切换
- 「其他配置」里可以直接粘贴配置内容导入播放来源，也可以继续从文件选择
- 设置里新增「软件语言」，可选中文繁体 / 中文简体，默认中文繁体，界面文案与歌词都会跟着切换
- 播放前先检查平台登录状态：没登录或没有可用的播放来源会直接提示去「音乐账号」登录，不再先把歌曲信息拉下来
- 解析页新增「字幕解析」模式：标题右侧下拉切换默认模式与字幕解析，字幕模式直接抓取视频字幕文案，支持一键复制与分段复制，并提示文案版权风险
- 在线歌单先出前 30 首，剩下的在列表底部点「加载更多」继续翻（旧的歌单接口失效已换新接口，顺带修好详情页一直显示没有歌曲的问题）
- 修复搜索平台与播放来源的选择重启后丢失的问题
- 搜索页歌曲右侧新增加号，可把这首加到自己选的歌单
- 搜索页支持弹性下拉刷新：松手过阈值重新拉取榜单与歌单，结果缓存到本地，当天首次进入自动刷一次

星拾取图是一款面向 Android 的短视频解析工具。界面使用原生 HTML、CSS、JavaScript 编写，运行在 WebView 中；原生层负责网络请求、文件保存、悬浮窗、在线更新、网络环境检测等能力。

应用不依赖前端框架，也没有 Gradle 工程，使用 `aapt2 + javac + d8 + zipalign + apksigner` 直接构建 APK。

| 相关链接 | 地址 |
| --- | --- |
| 软件仓库 | https://gitee.com/dingyiyun/Star-Pick |
| 最新安装包 | https://gitee.com/dingyiyun/Star-Pick/tree/master |
| 更新清单 | https://gitee.com/dingyiyun/Star-Pick/raw/master/latest.json |

### 版本信息

| 项目 | 信息 |
| --- | --- |
| 当前版本 | 1.4.1 |
| versionCode | 364 |
| 包名 | `com.xingshiqutu.wyyl` |
| 最低系统 | Android 7.0（API 24） |
| 目标系统 | Android 15（API 35） |
| 安装包 | `https://gitee.com/dingyiyun/Star-Pick/raw/master/xingshiqutu-1.4.1.apk` |
| 更新清单 | `output/latest.json` |

## 功能

### 解析与预览

- 粘贴短视频分享链接，自动提取其中的纯链接
- 支持标题、封面、视频、图集、实况等返回内容
- 解析结果按“实况 → 视频 → 图片 → 封面”的顺序展示
- 多图、多实况使用双列网格展示
- 单个内容可直接复制直链；多图或多实况时按钮置灰
- “全部内容”抽屉可查看完整返回信息，并逐项勾选保存
- 解析接口不可用时给出明确提示，不会展示空白结果

### 保存

- 图片、视频保存到 `DCIM/星拾取图`
- 实况内容会封装为相册可播放的动态照片
- 支持自动识别手机厂商，也可手动切换实况保存协议：
  - 自动识别
  - Google 标准
  - OPPO / realme / 一加
  - 小米 / Redmi / POCO
  - 三星
  - vivo / iQOO
  - 华为 / 荣耀
- 保存成功后展示缩略图、文件名和完整路径
- 本地保存默认展示最近 3 条，可进入“查看全部”按日期文件夹浏览

### 授权与免费额度

- 未授权用户每 7 天可免费解析 1 次
- 授权有效期 7 天，7天内不限次数使用
- 校验码固定 24 小时有效，24 小时内重复打开不会刷新
- 授权剩余时间按剩余天数/小时/分钟显示不同颜色
- 点击授权卡片可重置授权并重新激活

### 使用体验

- 首次使用提供聚光灯引导
- 深色 / 浅色主题切换，状态栏和导航栏同步
- 无网络、开启 VPN、代理或抓包环境时，无法使用

### 悬浮窗

- 在其他应用上显示 32dp 圆形悬浮球
- 点击悬浮球打开快捷解析面板
- 支持粘贴、解析、清空、保存、复制直链、查看全部内容
- 面板跟随悬浮球位置，可拖动标题移动

### 更新与公告

- 下载后校验包名、版本号和签名，再调起系统安装

## 安装

1. 下载 `xingshiqutu-1.4.1.apk`
2. 在手机上允许“安装未知应用”
3. 安装后首次打开，按提示确认联网用途
4. 需要保存内容时再授予存储权限，不会在启动时强制申请

首次保存实况照片前，建议在“设置 → 解析设置 → 实况保存协议”中确认当前协议。默认“自动识别”会根据手机品牌选择。

## 项目结构

```text
xingshiqutu/
├─ android/
│  ├─ AndroidManifest.xml
│  ├─ res/                         # 图标、颜色、字符串、自适应图标
│  ├─ src/com/xingshiqutu/wyyl/
│  │  ├─ MainActivity.java         # WebView、JS Bridge、下载保存、更新
│  │  ├─ FloatingService.java      # 悬浮球与快捷解析面板
│  │  ├─ MotionPhotoWriter.java    # 实况动态照片封装
│  │  └─ UpdateFileProvider.java   # 更新安装文件 Provider
│  └─ assets/www/                  # 构建时由 web/ 同步生成
├─ web/
│  ├─ index.html
│  ├─ css/app.css
│  ├─ js/app.js
│  ├─ js/mock-native.js            # 仅浏览器测试使用，不打包
│  ├─ __test.html                  # 仅浏览器测试使用，不打包
│  └─ icons/
├─ scripts/
│  ├─ build_apk.ps1                # 出安装包
│  ├─ build_release.ps1            # 出发布 zip、一键安装 zip、更新日志
│  ├─ make_readme.mjs              # 同步两份 README
│  └─ git_snapshot.ps1             # 本地提交
├─ output/
│  ├─ xingshiqutu-<版本>.apk        # 安装包本体
│  ├─ xingshiqutu-<版本>.zip        # 发布包（APK + latest.json + README + 更新日志）
│  ├─ xingshiqutu-<版本>-一键安装.zip  # 解压后双击 安装-<版本>.bat
│  ├─ 更新日志-<版本>.md             # 本版更新日志
│  ├─ latest.json
│  └─ README.md
└─ .secrets/                       # 签名文件，禁止提交
```

## 构建

### 环境

- Windows PowerShell 5.1 或更高版本
- JDK 17
- Android SDK Platform 35
- Android SDK Build-Tools 35.0.1（需要 `aapt2`、`zipalign`、`d8`、`apksigner`）

脚本会按以下顺序查找 SDK 和 JDK：

1. 命令行参数 `-AndroidSdk`、`-JavaHome`
2. 环境变量 `ANDROID_HOME`、`ANDROID_SDK_ROOT`、`JAVA_HOME`
3. 项目父目录下的 `.android-sdk`、`.jdks/jdk-17.0.20.1+1`

### 构建命令

在项目根目录执行：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\build_apk.ps1
```

指定 SDK 和 JDK：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\build_apk.ps1 `
  -AndroidSdk "D:\Android\Sdk" `
  -JavaHome "C:\Program Files\Java\jdk-17"
```

只构建未签名包：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\build_apk.ps1 -Unsigned
```

默认输出：

```text
output/xingshiqutu-<versionName>.apk
```

脚本会自动完成：

- 同步 `web/` 到 `android/assets/www`
- 编译资源并生成 `R.java`
- 编译 Java、生成 `classes.dex`
- 校验 assets 条目和路径
- zipalign 4 字节对齐
- v1 + v2 + v3 签名
- 校验签名、`resources.arsc` 和 assets 完整性

### 版本号规则

小功能更新递增补丁号，重要更新递增次版本号：

```text
1.0.1 → 1.0.2   小功能/修复
1.0.1 → 1.1.0   重要更新
1.1.7 → 1.1.8   当前版本之后的小更新
```

发版时必须同步修改：

- `android/AndroidManifest.xml` 的 `versionCode`、`versionName`
- `web/js/app.js` 的 `APP_VERSION`、`APP_VERSION_CODE`
- `web/js/app.js` 的 `CHANGELOG` 顶部记录

构建脚本会校验 `AndroidManifest.xml` 与 `app.js` 的版本名是否一致，不一致会直接终止构建。

### 签名

签名文件默认位于：

```text
.secrets/xingshi-release.jks
.secrets/keystore.pass
```

签名文件不包含在仓库中，也不应该提交。更新包必须使用同一签名证书，否则已安装用户无法覆盖安装。

## 远程配置

### latest.json

在线更新清单放在 Gitee 仓库根目录，例如：

```json
{
  "force": "0",
  "version": "1.1.7",
  "versionCode": 364,
  "content": "星拾取图 1.1.7 更新\n首次引导最后一步新增底部抽屉上拉全屏演示。\n授权卡片所有状态均显示边缘流光。\n公告弹窗改用 notes 作为公告文本。",
  "url": "https://gitee.com/dingyiyun/Star-Pick/raw/master/xingshiqutu-1.1.7.apk",
  "size": 219103,
  "sha256": "1505f5cba818d84c7b4920273eacbca8d05a0711a89937a3756ef01069b759a7",
  "publishedAt": "2026-11-29"
}
```

字段说明：

| 字段 | 说明 |
| --- | --- |
| `force` | `"1"` 为强制更新，其他值为普通更新 |
| `version` | 展示版本号 |
| `versionCode` | 用于判断是否比已安装版本新 |
| `content` | 更新说明，支持 `\n` 换行 |
| `url` | APK 直链，必须使用 HTTPS |
| `size` | APK 字节数 |
| `sha256` | APK SHA-256，小写十六进制 |
| `publishedAt` | 发布日期 |

`url` 建议使用 ASCII 文件名，例如 `xingshiqutu-1.1.51.apk`。仓库中同时保留中文名副本没有问题，但清单里应指向实际上传的文件名。

### ad.json

公告配置同样放在仓库根目录：

```json
{
  "Switch": 1,
  "Title": "使用提示",
  "notes": "这是一条公告正文。\n可以包含多行内容。",
  "Picture": "",
  "Link": ""
}
```

| 字段 | 说明 |
| --- | --- |
| `Switch` | `1` 显示公告，`0` 或其他值不显示 |
| `Title` | 公告标题，缺省为“公告” |
| `notes` | 公告正文，优先读取；为空时兼容读取 `Content` |
| `Picture` | 图片直链或图片地址；为 `1` 或空字符串时不显示 |
| `Link` | “查看详情”按钮链接，必须是 HTTPS |

`notes` 可以是字符串，也可以是字符串数组，数组会按行拼接。

## 技术说明

### WebView

- 页面通过自定义源 `https://appassets.local` 加载
- `shouldInterceptRequest` 从 `assets/www` 返回页面、样式、脚本和图标
- 禁止访问本地 `file://` 和任意 `content://`
- 禁止混合内容和远程调试
- 页面缩放锁定为 100%，全页面禁用缩放

### JS Bridge

原生对象名为 `XingshiNative`，包含同步方法和异步方法。异步方法通过回调返回：

```javascript
window.__nativeResult(id, payload);
window.__nativeProgress(id, percent);
```

主要能力：

- `getEnv` / `getAppInfo`
- `getData` / `saveData`
- `httpRequest`
- `downloadMedia`
- `getNetworkTime`
- `copyText` / `copyTextAsync`
- `setFloating`
- `downloadUpdate` / `installUpdate`
- `openFile` / `openDirectory`
- `finishApp`

### 网络检测

原生层会检测：

- 当前网络是否可用
- 是否存在 VPN 网络
- 是否配置了系统代理或 JVM 代理

检测到无网络、VPN 或代理时，WebView 只展示离线提示页，不加载主页面。网络恢复后可点击“重新检测”。

### 数据位置

| 数据 | 位置 |
| --- | --- |
| 应用设置、授权、记录、保存列表 | 应用私有目录 `filesDir/xingshi-data.json` |
| 免费额度标记 | 手机存储根目录 `.xingshiqutu/free.json` |
| 保存的图片/视频 | `DCIM/星拾取图` |
| 更新包 | 应用缓存目录 `cacheDir/updates` |

免费额度标记放在根目录是为了避免用户清除应用数据后重复领取；授权和业务数据仍以应用私有目录为准。

### 权限

应用按需申请，不会在首次启动时一次性申请全部权限：

- `INTERNET`、`ACCESS_NETWORK_STATE`：联网解析、公告和更新
- `WRITE_EXTERNAL_STORAGE` / `MANAGE_EXTERNAL_STORAGE`：保存到 `DCIM/星拾取图` 及写入根目录免费标记
- `SYSTEM_ALERT_WINDOW`：悬浮窗
- `REQUEST_INSTALL_PACKAGES`：安装更新
- `POST_NOTIFICATIONS`：悬浮窗前台服务通知
- `FOREGROUND_SERVICE`、`FOREGROUND_SERVICE_SPECIAL_USE`：悬浮窗服务

## 发布流程

1. 修改版本号和更新日志
2. 构建 APK
3. 将 `output/xingshiqutu-1.4.1.apk` 上传到 Gitee 仓库根目录
4. 计算新 APK 的 `size` 和 `sha256`
5. 更新 `latest.json` 并上传
6. 安装旧版本，确认能检测更新并下载安装

可以直接使用 PowerShell 计算：

```powershell
$apk = "output\xingshiqutu-1.4.1.apk"
Get-Item $apk | Select-Object Length
Get-FileHash $apk -Algorithm SHA256
```

## 常见问题

### 启动后提示无法连接网络

检查手机是否联网，并关闭 VPN、代理和抓包工具。网络恢复后点击“重新检测”。

### 解析失败

解析依赖第三方接口，可能出现点数不足、接口维护或链接不支持。应用会在点数小于等于 1 时自动重新注册接口账号；如果仍失败，稍后再试。

### 实况保存后不会动

不同厂商相册对动态照片的识别规则不同。进入“设置 → 解析设置 → 实况保存协议”，切换到对应品牌后重新保存。

### 检测不到更新

确认 `latest.json` 已上传、`versionCode` 大于已安装版本，并且 APK 直链可以访问。Gitee 原始文件地址应使用：

```text
https://gitee.com/dingyiyun/Star-Pick/raw/master/latest.json
```

### 更新安装失败

更新包必须与已安装应用使用同一签名证书，包名也必须一致。不同签名的包无法覆盖安装。

## 说明

- 本项目用于学习与交流，仓库未附带开源许可证；如需分发或商用，请先获得作者许可。
- 解析内容版权归原作者所有。请勿将本工具用于侵犯版权、批量搬运或其他违法用途。
- 第三方解析接口的可用性、稳定性和计费规则由服务提供方决定，本项目不对此作出保证。
