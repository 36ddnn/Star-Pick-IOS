# 生成 output 里的发行辅助包：发布 zip、一键安装 zip、本版更新日志
# 用法：powershell -NoProfile -ExecutionPolicy Bypass -File scripts\build_release.ps1
#   - 读取根目录 latest.json 拿版本号、更新点、大小、SHA-256
#   - 产物（都在 output\）：
#       xingshiqutu-<ver>.zip            发布包（APK + latest.json + README.md + 更新日志）
#       xingshiqutu-<ver>-一键安装.zip    双击即装（APK + 安装-<ver>.bat + 更新日志）
#       更新日志-<ver>.md                 本版更新日志（人读版）

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root 'output'
$latestPath = Join-Path $root 'latest.json'
$readmePath = Join-Path $root 'README.md'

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
$log.Add(("- SHA-256：{0}" -f $sha))
$log.Add(("- 在线更新清单：{0}" -f $latest.url))
$log.Add('')
$log.Add('## 更新点')
$log.Add('')
foreach ($p in $points) {
  $text = $p.Trim().TrimEnd($trimChars)
  if ($text) { $log.Add(("- {0}" -f $text)) }
}
$log.Add('')
$log.Add('## 安装')
$log.Add('')
$log.Add(('1. 手机直接安装 `xingshiqutu-{0}.apk`（允许「安装未知来源应用」）。' -f $ver))
$log.Add(('2. 或者解压 `xingshiqutu-{0}-一键安装.zip`，双击 `安装-{0}.bat`，用数据线连电脑自动装。' -f $ver))
$logPath = Join-Path $out ("更新日志-{0}.md" -f $ver)
[System.IO.File]::WriteAllText($logPath, ($log -join $crlf) + $crlf, (New-Object System.Text.UTF8Encoding($false)))

# ---------- 一键安装 bat（GBK 编码，中文 Windows 双击不乱码） ----------
$batName = "安装-$ver.bat"
$batLines = @(
  '@echo off',
  'setlocal enabledelayedexpansion',
  'chcp 936 >nul',
  'cd /d "%~dp0"',
  ('echo 星拾取图 {0} 一键安装' -f $ver),
  'echo.',
  'set "ADB=adb"',
  'where adb >nul 2>nul',
  'if errorlevel 1 set "ADB=%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe"',
  'if not exist "%ADB%" (',
  '  echo 没找到 adb。请先装 Android SDK Platform-Tools，或直接把 APK 拷到手机安装。',
  '  echo 下载: https://developer.android.google.cn/studio/releases/platform-tools',
  '  pause',
  '  exit /b 1',
  ')',
  'set "SERIAL=%~1"',
  'set "COUNT=0"',
  'for /f "skip=1 tokens=1,2" %%a in (''"%ADB%" devices'') do (',
  '  if "%%b"=="device" set /a COUNT+=1',
  ')',
  'if "%COUNT%"=="0" (',
  '  echo 没检测到手机。请用数据线连电脑，并在开发者选项里打开「USB 调试」，弹窗里点允许。',
  '  "%ADB%" devices',
  '  pause',
  '  exit /b 1',
  ')',
  'if "%COUNT%"=="1" if not defined SERIAL (',
  '  for /f "skip=1 tokens=1,2" %%a in (''"%ADB%" devices'') do if "%%b"=="device" set "SERIAL=%%a"',
  ')',
  'if not defined SERIAL (',
  '  echo 检测到多台设备，请输入要安装的那一台序列号（下面第一列）：',
  '  "%ADB%" devices',
  '  set /p SERIAL=序列号: ',
  ')',
  'echo.',
  ('echo 正在把 xingshiqutu-{0}.apk 装到 !SERIAL! …' -f $ver),
  'echo 手机上如果弹窗，请点「允许」。',
  ('"%ADB%" -s "!SERIAL!" install -r -d "xingshiqutu-{0}.apk"' -f $ver),
  'if errorlevel 1 (',
  '  echo.',
  '  echo 安装失败：检查数据线、USB 调试授权，以及手机上是否点了允许。',
  '  pause',
  '  exit /b 1',
  ')',
  'echo.',
  'echo 装好了，可以在手机上打开「星拾取图」。',
  'pause'
)
$batPath = Join-Path $out $batName
[System.IO.File]::WriteAllText($batPath, ($batLines -join $crlf) + $crlf, [System.Text.Encoding]::GetEncoding(936))

# ---------- 打包 ----------
Add-Type -AssemblyName System.IO.Compression.FileSystem
$stage1 = Join-Path $out '_stage_release'
$stage2 = Join-Path $out '_stage_install'
foreach ($d in @($stage1, $stage2)) {
  if (Test-Path $d) { Remove-Item $d -Recurse -Force }
  New-Item -ItemType Directory -Path $d | Out-Null
}

Copy-Item $apk $stage1
Copy-Item $latestPath $stage1
if (Test-Path $readmePath) { Copy-Item $readmePath $stage1 }
Copy-Item $logPath $stage1

Copy-Item $apk $stage2
Copy-Item $batPath $stage2
Copy-Item $logPath $stage2

$pubZip = Join-Path $out ("xingshiqutu-{0}.zip" -f $ver)
$insZip = Join-Path $out ("xingshiqutu-{0}-一键安装.zip" -f $ver)
foreach ($pair in @(@($stage1, $pubZip), @($stage2, $insZip))) {
  if (Test-Path $pair[1]) { Remove-Item $pair[1] -Force }
  [System.IO.Compression.ZipFile]::CreateFromDirectory($pair[0], $pair[1]) | Out-Null
  Remove-Item $pair[0] -Recurse -Force
}

# bat 只放在一键安装包里，output 根目录不保留
Remove-Item $batPath -Force

Write-Host ''
Write-Host ("版本 {0}（versionCode {1}）" -f $ver, $latest.versionCode)
Write-Host ("  APK      {0}  {1} 字节" -f (Split-Path $apk -Leaf), $apkItem.Length)
Write-Host ("  SHA-256  {0}" -f $sha)
Write-Host ("  更新日志 {0}" -f (Split-Path $logPath -Leaf))
Write-Host ("  发布包   {0}  {1} 字节" -f (Split-Path $pubZip -Leaf), (Get-Item $pubZip).Length)
Write-Host ("  一键安装 {0}  {1} 字节" -f (Split-Path $insZip -Leaf), (Get-Item $insZip).Length)
