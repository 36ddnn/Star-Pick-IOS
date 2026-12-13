# 冷启动 / 热启动耗时基线：用 am start -W 的真实数字，三台设备都能跑
# 用法：pwsh -File scripts\perf_probe.ps1 -Devices "127.0.0.1:16448","320125486350","10ADBF3AFT000X7"
param(
  [string]$Devices = '',
  [int]$Runs = 3,
  [string]$Package = 'com.xingshiqutu.wyyl',
  [string]$Activity = 'com.xingshiqutu.wyyl/.MainActivity',
  [string]$Adb = ''
)

if (-not $Adb) {
  $candidate = Join-Path $env:LOCALAPPDATA 'Android\Sdk\platform-tools\adb.exe'
  if (Test-Path $candidate) { $Adb = $candidate } else { $Adb = 'adb' }
}

if (-not $Devices) {
  $Devices = ((& $Adb devices) | Select-String -Pattern '^[^\s]+\s+device$' | ForEach-Object { ($_ -split '\s+')[0] }) -join ','
}
$deviceList = $Devices -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ }

function Measure-Launch([string]$device, [switch]$cold) {
  if ($cold) {
    & $Adb -s $device shell "am force-stop $Package" | Out-Null
    Start-Sleep -Milliseconds 800
  }
  $out = & $Adb -s $device shell "am start -W -n $Activity"
  $totalMatch = [regex]::Match(($out -join "`n"), 'TotalTime:\s*(\d+)')
  $waitMatch = [regex]::Match(($out -join "`n"), 'WaitTime:\s*(\d+)')
  $total = if ($totalMatch.Success) { $totalMatch.Groups[1].Value } else { '' }
  $wait = if ($waitMatch.Success) { $waitMatch.Groups[1].Value } else { '' }
  [pscustomobject]@{
    totalMs = if ($total) { [int]$total } else { -1 }
    waitMs  = if ($wait) { [int]$wait } else { -1 }
  }
}

$report = @()
foreach ($device in $deviceList) {
  $model = (& $Adb -s $device shell getprop ro.product.model).Trim()
  $release = (& $Adb -s $device shell getprop ro.build.version.release).Trim()
  $cold = @()
  $warm = @()
  for ($i = 0; $i -lt $Runs; $i++) { $cold += (Measure-Launch $device -cold).totalMs }
  for ($i = 0; $i -lt $Runs; $i++) {
    Start-Sleep -Milliseconds 500
    $warm += (Measure-Launch $device).totalMs
  }
  $row = [pscustomobject]@{
    device    = $device
    model     = $model
    android   = $release
    coldMs    = $cold
    warmMs    = $warm
    coldAvgMs = [int](($cold | Measure-Object -Average).Average)
    warmAvgMs = [int](($warm | Measure-Object -Average).Average)
  }
  $report += $row
  "{0} ({1}, Android {2}): 冷启动 {3}ms / 热启动 {4}ms（各 {5} 次）" -f $row.model, $device, $row.android, $row.coldAvgMs, $row.warmAvgMs, $Runs
}

$dir = Join-Path $PSScriptRoot '..\tests\perf'
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
$path = Join-Path $dir 'last-run.json'
[pscustomobject]@{
  at       = (Get-Date).ToString('yyyy-MM-dd HH:mm:ss')
  package  = $Package
  runs     = $Runs
  devices  = $report
} | ConvertTo-Json -Depth 5 | Set-Content -Path $path -Encoding UTF8
"已写入 $path"
