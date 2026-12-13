#Requires -Version 5.1
<#
  构建「分卷制作工具」APK：aapt2 + javac + d8 + zipalign + apksigner。
  网页资源只有 tools\分卷制作工具.html，构建时复制到 fenjuan\assets\www\index.html。
#>
[CmdletBinding()]
param(
  [string]$AndroidSdk = "",
  [string]$JavaHome = "",
  [string]$BuildToolsVersion = "",
  [string]$Platform = "",
  [string]$Output = "",
  [string]$Keystore = "",
  [string]$KeyAlias = "xingshi",
  [string]$KeystorePasswordFile = "",
  [switch]$Unsigned
)

$ErrorActionPreference = "Stop"

function Write-Step([string]$text) {
  Write-Host ""
  Write-Host "==> $text" -ForegroundColor Cyan
}

function Assert-Exit([string]$what) {
  if ($LASTEXITCODE -ne 0) { throw "$what 失败（exit code $LASTEXITCODE）" }
}

function Resolve-Executable([string]$path, [string]$what) {
  if (-not (Test-Path $path)) { throw "找不到 $what：$path" }
  return (Resolve-Path $path).Path
}

function ConvertTo-VersionKey([string]$name) {
  $digits = ($name -replace "[^0-9.]", "").Trim(".")
  if (-not $digits) { return [version]"0.0.0.0" }
  $parts = @($digits.Split(".") | Where-Object { $_ -ne "" })
  while ($parts.Count -lt 4) { $parts += "0" }
  try { return [version]($parts[0..3] -join ".") } catch { return [version]"0.0.0.0" }
}

function Get-HighestDirectory([string]$root, [string]$filter, [string]$probe) {
  if (-not (Test-Path $root)) { return $null }
  return Get-ChildItem $root -Directory |
    Where-Object { $_.Name -like $filter -and (Test-Path (Join-Path $_.FullName $probe)) } |
    ForEach-Object { [pscustomobject]@{ Dir = $_; Key = (ConvertTo-VersionKey $_.Name) } } |
    Sort-Object Key -Descending |
    Select-Object -First 1 -ExpandProperty Dir
}

$root = Split-Path -Parent $PSScriptRoot
$projectDir = Join-Path $root "fenjuan"
$manifestPath = Join-Path $projectDir "AndroidManifest.xml"
$resDir = Join-Path $projectDir "res"
$srcDir = Join-Path $projectDir "src"
$assetRoot = Join-Path $projectDir "assets"
$wwwDir = Join-Path $assetRoot "www"
$pageSource = Join-Path $root "tools\分卷制作工具.html"
$buildDir = Join-Path $projectDir "build"
$secretsDir = Join-Path $root ".secrets"

if (-not (Test-Path $manifestPath)) { throw "找不到 AndroidManifest.xml：$manifestPath" }
if (-not (Test-Path $pageSource)) { throw "找不到网页：$pageSource" }

[xml]$manifestXml = Get-Content $manifestPath -Raw
$androidNs = "http://schemas.android.com/apk/res/android"
$versionName = $manifestXml.manifest.GetAttribute("versionName", $androidNs)
$versionCode = $manifestXml.manifest.GetAttribute("versionCode", $androidNs)
$packageName = $manifestXml.manifest.GetAttribute("package")

if (-not $AndroidSdk) { $AndroidSdk = $env:ANDROID_HOME }
if (-not $AndroidSdk) { $AndroidSdk = $env:ANDROID_SDK_ROOT }
if (-not $AndroidSdk) {
  $sdkCandidates = @(
    (Join-Path (Split-Path -Parent $root) ".android-sdk"),
    "D:\deepseekHARNESS\.android-sdk"
  )
  $AndroidSdk = $sdkCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
}
if (-not (Test-Path $AndroidSdk)) { throw "找不到 Android SDK：$AndroidSdk" }
$AndroidSdk = (Resolve-Path $AndroidSdk).Path

$buildToolsRoot = Join-Path $AndroidSdk "build-tools"
if ($BuildToolsVersion) {
  $buildTools = Get-Item (Join-Path $buildToolsRoot $BuildToolsVersion) -ErrorAction SilentlyContinue
} else {
  $buildTools = Get-HighestDirectory $buildToolsRoot "*" "aapt2.exe"
}
if (-not $buildTools) { throw "找不到 build-tools（需要 aapt2.exe）。" }

$aapt2 = Resolve-Executable (Join-Path $buildTools.FullName "aapt2.exe") "aapt2"
$zipalign = Resolve-Executable (Join-Path $buildTools.FullName "zipalign.exe") "zipalign"
$d8 = Resolve-Executable (Join-Path $buildTools.FullName "d8.bat") "d8"
$apksignerJar = Resolve-Executable (Join-Path $buildTools.FullName "lib\apksigner.jar") "apksigner.jar"

if (-not $Platform) {
  $platformDir = Get-HighestDirectory (Join-Path $AndroidSdk "platforms") "android-*" "android.jar"
} else {
  $platformDir = Get-Item (Join-Path $AndroidSdk "platforms" $Platform) -ErrorAction SilentlyContinue
}
if (-not $platformDir) { throw "找不到 Android platform（需要 android.jar）。" }
$androidJar = Resolve-Executable (Join-Path $platformDir.FullName "android.jar") "android.jar"

if (-not $JavaHome) { $JavaHome = $env:JAVA_HOME }
if (-not $JavaHome) {
  $jdkCandidates = @(
    (Join-Path (Split-Path -Parent $root) ".jdks\jdk-17.0.20.1+1"),
    "D:\deepseekHARNESS\.jdks\jdk-17.0.20.1+1"
  )
  $JavaHome = $jdkCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
}
if (-not $JavaHome -or -not (Test-Path $JavaHome)) { throw "找不到 Java 17：请设置 JAVA_HOME 或传入 -JavaHome" }
$java = Resolve-Executable (Join-Path $JavaHome "bin\java.exe") "java"
$javac = Resolve-Executable (Join-Path $JavaHome "bin\javac.exe") "javac"

if (-not $Output) {
  $Output = Join-Path $root "tools\分卷制作工具-$versionName$(if ($Unsigned) { '-unsigned' }).apk"
}
$Output = [System.IO.Path]::GetFullPath($Output)
$outputDir = Split-Path -Parent $Output
if (-not (Test-Path $outputDir)) { New-Item -ItemType Directory -Force -Path $outputDir | Out-Null }

if (-not $Keystore) { $Keystore = Join-Path $secretsDir "xingshi-release.jks" }
if (-not $KeystorePasswordFile) { $KeystorePasswordFile = Join-Path $secretsDir "keystore.pass" }
if (-not $Unsigned) {
  if (-not (Test-Path $Keystore)) { throw "找不到签名文件：$Keystore" }
  if (-not (Test-Path $KeystorePasswordFile)) { throw "找不到密码文件：$KeystorePasswordFile" }
}

Write-Host "分卷制作工具 APK 构建" -ForegroundColor Green
Write-Host "  工程目录   : $projectDir"
Write-Host "  版本       : $versionName (versionCode $versionCode)  $packageName"
Write-Host "  build-tools: $($buildTools.Name)"
Write-Host "  platform   : $($platformDir.Name)"
Write-Host "  Java       : $JavaHome"
Write-Host "  输出       : $Output"

$env:JAVA_HOME = $JavaHome
$env:PATH = (Join-Path $JavaHome "bin") + ";" + $env:PATH

New-Item -ItemType Directory -Force -Path $buildDir | Out-Null

Write-Step "同步网页 → assets\www"
if (Test-Path $wwwDir) { Remove-Item $wwwDir -Recurse -Force }
New-Item -ItemType Directory -Force -Path $wwwDir | Out-Null
Copy-Item $pageSource (Join-Path $wwwDir "index.html") -Force
$assetFiles = @(Get-ChildItem $wwwDir -Recurse -File)
if ($assetFiles.Count -eq 0) { throw "网页资源为空" }
Write-Host "  已同步 $($assetFiles.Count) 个文件。"

Write-Step "aapt2 compile"
$compiledRes = Join-Path $buildDir "resources.zip"
if (Test-Path $compiledRes) { Remove-Item $compiledRes -Force }
& $aapt2 compile --dir $resDir -o $compiledRes
Assert-Exit "aapt2 compile"

Write-Step "aapt2 link"
$baseApk = Join-Path $buildDir "base.apk"
$genDir = Join-Path $buildDir "gen"
if (Test-Path $baseApk) { Remove-Item $baseApk -Force }
if (Test-Path $genDir) { Remove-Item $genDir -Recurse -Force }
New-Item -ItemType Directory -Force -Path $genDir | Out-Null
& $aapt2 link -o $baseApk -I $androidJar --manifest $manifestPath -A $assetRoot --java $genDir --auto-add-overlay $compiledRes
Assert-Exit "aapt2 link"

Write-Step "修正 assets 路径分隔符"
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::Open($baseApk, "Update")
try {
  $brokenEntries = @($zip.Entries | Where-Object { $_.FullName.Contains("\") })
  foreach ($entry in $brokenEntries) {
    $newName = $entry.FullName.Replace("\", "/")
    $buffer = New-Object System.IO.MemoryStream
    $sourceStream = $entry.Open()
    try { $sourceStream.CopyTo($buffer) } finally { $sourceStream.Dispose() }
    $assetBytes = $buffer.ToArray()
    $buffer.Dispose()
    $entry.Delete()
    $newEntry = $zip.CreateEntry($newName, [System.IO.Compression.CompressionLevel]::Optimal)
    $targetStream = $newEntry.Open()
    try { $targetStream.Write($assetBytes, 0, $assetBytes.Length) } finally { $targetStream.Dispose() }
  }
} finally {
  $zip.Dispose()
}

Write-Step "javac"
$classesDir = Join-Path $buildDir "classes"
if (Test-Path $classesDir) { Remove-Item $classesDir -Recurse -Force }
New-Item -ItemType Directory -Force -Path $classesDir | Out-Null
$javaSources = @(Get-ChildItem $srcDir -Recurse -Filter "*.java" | ForEach-Object { $_.FullName })
$javaSources += @(Get-ChildItem $genDir -Recurse -Filter "*.java" | ForEach-Object { $_.FullName })
if ($javaSources.Count -eq 0) { throw "没有 .java 源文件" }
$javacArgs = @(
  "-encoding", "UTF-8",
  "-source", "8", "-target", "8", "-Xlint:-options",
  "-classpath", $androidJar,
  "-d", $classesDir
) + $javaSources
& $javac @javacArgs
Assert-Exit "javac"

Write-Step "d8"
$dexDir = Join-Path $buildDir "dex"
if (Test-Path $dexDir) { Remove-Item $dexDir -Recurse -Force }
New-Item -ItemType Directory -Force -Path $dexDir | Out-Null
$classFiles = @(Get-ChildItem $classesDir -Recurse -Filter "*.class" | ForEach-Object { $_.FullName })
if ($classFiles.Count -eq 0) { throw "javac 没有产出 class 文件" }
$classesJar = Join-Path $buildDir "classes.jar"
if (Test-Path $classesJar) { Remove-Item $classesJar -Force }
$jarExe = Resolve-Executable (Join-Path $JavaHome "bin\jar.exe") "jar"
& $jarExe cf $classesJar -C $classesDir .
Assert-Exit "jar"
& $d8 --lib $androidJar --min-api 24 --output $dexDir $classesJar
Assert-Exit "d8"
$dexFile = Join-Path $dexDir "classes.dex"
if (-not (Test-Path $dexFile)) { throw "d8 未生成 classes.dex" }

Write-Step "写入 classes.dex"
$zip = [System.IO.Compression.ZipFile]::Open($baseApk, "Update")
try {
  $existing = $zip.GetEntry("classes.dex")
  if ($existing) { $existing.Delete() }
  $entry = $zip.CreateEntry("classes.dex", [System.IO.Compression.CompressionLevel]::Optimal)
  $stream = $entry.Open()
  try {
    $dexBytes = [System.IO.File]::ReadAllBytes($dexFile)
    $stream.Write($dexBytes, 0, $dexBytes.Length)
  } finally {
    $stream.Dispose()
  }
} finally {
  $zip.Dispose()
}

Write-Step "zipalign"
$alignedApk = Join-Path $buildDir "aligned.apk"
if (Test-Path $alignedApk) { Remove-Item $alignedApk -Force }
& $zipalign -f 4 $baseApk $alignedApk
Assert-Exit "zipalign"

if ($Unsigned) {
  Copy-Item $alignedApk $Output -Force
} else {
  Write-Step "apksigner sign"
  $password = (Get-Content $KeystorePasswordFile -Raw).Trim()
  if (-not $password) { throw "密码文件为空" }
  $env:FENJUAN_KS_PASS = $password
  try {
    & $java -jar $apksignerJar sign `
      --ks $Keystore `
      --ks-key-alias $KeyAlias `
      --ks-pass "env:FENJUAN_KS_PASS" `
      --key-pass "env:FENJUAN_KS_PASS" `
      --v1-signing-enabled true `
      --v2-signing-enabled true `
      --v3-signing-enabled true `
      --out $Output $alignedApk
    Assert-Exit "apksigner sign"
  } finally {
    Remove-Item Env:FENJUAN_KS_PASS -ErrorAction SilentlyContinue
  }
}
if (-not (Test-Path $Output)) { throw "没有生成 APK：$Output" }

Write-Step "校验 APK"
$zip = [System.IO.Compression.ZipFile]::OpenRead($Output)
try {
  $names = @($zip.Entries | ForEach-Object { $_.FullName })
  if (@($names | Where-Object { $_.Contains("\") }).Count -gt 0) { throw "APK 内存在反斜杠路径" }
  $arsc = $zip.GetEntry("resources.arsc")
  if (-not $arsc) { throw "缺少 resources.arsc" }
  if ($arsc.CompressedLength -ne $arsc.Length) { throw "resources.arsc 被压缩了" }
  if ($names -notcontains "assets/www/index.html") { throw "缺少 assets/www/index.html" }
  if ($names -notcontains "classes.dex") { throw "缺少 classes.dex" }
  Write-Host "  条目、resources.arsc、assets、classes.dex 正常。"
} finally {
  $zip.Dispose()
}

Write-Step "zipalign -c 4"
& $zipalign -c 4 $Output
Assert-Exit "zipalign -c"

if (-not $Unsigned) {
  Write-Step "apksigner verify"
  & $java -jar $apksignerJar verify --print-certs $Output
  Assert-Exit "apksigner verify"
}

$apkInfo = Get-Item $Output
$sha256 = (Get-FileHash $Output -Algorithm SHA256).Hash.ToLower()
Write-Host ""
Write-Host "构建完成" -ForegroundColor Green
Write-Host "  文件  : $($apkInfo.FullName)"
Write-Host "  大小  : $([math]::Round($apkInfo.Length / 1KB, 1)) KB"
Write-Host "  SHA-256: $sha256"
