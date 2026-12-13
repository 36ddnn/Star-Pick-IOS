# 生成 output\发行版本 里的发行内容：APK 主程序 + 本版更新日志（平铺，不带版本子目录）
# 用法：powershell -NoProfile -ExecutionPolicy Bypass -File scripts\build_release.ps1
#   - 读取根目录 latest.json 拿版本号、更新点、大小、SHA-256
#   - 产物（都在 output\发行版本\）：
#       xingshiqutu-<版本>.apk    安装包本体（同名同内容，用于上传仓库）
#       更新日志-<版本>.md        本版更新日志（人读版）

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root 'output'
$latestPath = Join-Path $root 'latest.json'

if (-not (Test-Path $latestPath)) { throw "找不到 latest.json：$latestPath" }
$latest = Get-Content $latestPath -Raw | ConvertFrom-Json
$ver = [string]$latest.version
$apk = Join-Path $out ("xingshiqutu-{0}.apk" -f $ver)
if (-not (Test-Path $apk)) { throw "找不到安装包：$apk（先跑 scripts\build_apk.ps1）" }

$apkItem = Get-Item $apk
$sha = (Get-FileHash $apk -Algorithm SHA256).Hash.ToLower()
if ($apkItem.Length -ne [int64]$latest.size -or $sha -ne ([string]$latest.sha256).ToLower()) {
  Write-Warning ("latest.json 里的 size/sha256 和实际文件不一致：实际 {0} / {1}" -f $apkItem.Length, $sha)
}

# ---------- 发行版本文件夹 ----------
$releaseDir = Join-Path $out '发行版本'
New-Item -ItemType Directory -Path $releaseDir -Force | Out-Null

# ---------- 更新日志 ----------
$crlf = [string][char]13 + [string][char]10
$trimChars = [char[]]@([char]0x3002, [char]0xFF1B, [char]0x3001, [char]0xFF0C)
$points = ([string]$latest.content).Split([char]0xFF1B, [System.StringSplitOptions]::RemoveEmptyEntries)
$log = New-Object System.Collections.Generic.List[string]
$log.Add(("# 星拾取图 {0} 更新日志" -f $ver))
$log.Add('')
$log.Add(("- 版本号：{0}" -f $ver))
$log.Add(("- versionCode：{0}" -f $latest.versionCode))
$log.Add(("- 发布日期：{0}" -f $latest.publishedAt))
$log.Add(("- 安装包：xingshiqutu-{0}.apk（{1} 字节 / {2:N2} MB）" -f $ver, $apkItem.Length, ($apkItem.Length / 1MB)))
$log.Add('## 更新点')
$log.Add('')
foreach ($p in $points) {
  $text = $p.Trim().TrimEnd($trimChars)
  if ($text) { $log.Add(("- {0}" -f $text)) }
}
$log.Add('')
$log.Add('## 安装')
$log.Add(('非浏览器访问用户请复制 `https://gitee.com/dingyiyun/Star-Pick/releases/tag/v{0}` 到浏览器再下载。' -f $ver))
$log.Add('')
$log.Add('[![下载](https://img.shields.io/badge/点击下载-最新版-28a745?style=for-the-badge)](https://gitee.com/dingyiyun/Star-Pick/releases/download/v{0}/xingshiqutu-{0}.apk)' -f $ver)
$log.Add(('手机直接安装 `xingshiqutu-{0}.apk`（允许「安装未知来源应用」）。' -f $ver))
$logPath = Join-Path $releaseDir ("更新日志-{0}.md" -f $ver)
[System.IO.File]::WriteAllText($logPath, ($log -join $crlf) + $crlf, (New-Object System.Text.UTF8Encoding($false)))

# ---------- 拷贝 APK ----------
$apkOut = Join-Path $releaseDir ("xingshiqutu-{0}.apk" -f $ver)
Copy-Item $apk $apkOut -Force

# ---------- 清理旧产物 ----------
# 旧命名的「发行版」目录、output 根目录里的更新日志、zip、一键安装 bat、_stage_* 临时目录都不再保留
$legacyDir = Join-Path $out '发行版'
if (Test-Path $legacyDir) { Remove-Item $legacyDir -Recurse -Force }
foreach ($stale in @(
  (Join-Path $out ("更新日志-{0}.md" -f $ver)),
  (Join-Path $out ("xingshiqutu-{0}.zip" -f $ver)),
  (Join-Path $out ("xingshiqutu-{0}-一键安装.zip" -f $ver)),
  (Join-Path $out ("安装-{0}.bat" -f $ver)),
  (Join-Path $out '_stage_release'),
  (Join-Path $out '_stage_install')
)) {
  if (Test-Path $stale) { Remove-Item $stale -Recurse -Force }
}

Write-Host ''
Write-Host ("版本 {0}（versionCode {1}）" -f $ver, $latest.versionCode)
Write-Host ("  APK      {0}  {1} 字节" -f (Split-Path $apkOut -Leaf), (Get-Item $apkOut).Length)
Write-Host ("  SHA-256  {0}" -f $sha)
Write-Host ("  更新日志 {0}" -f (Split-Path $logPath -Leaf))
Write-Host ("  发行目录 {0}" -f $releaseDir)
