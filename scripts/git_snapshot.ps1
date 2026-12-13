# 本地快照：每轮回复结束前跑一次，把本轮改动提交成本地 git 记录。
# 用法：powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\git_snapshot.ps1 -Message "feat: 一句话"
param(
  [Parameter(Mandatory = $true)][string]$Message
)
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
git add -A
$pending = git status --porcelain
if (-not $pending) {
  Write-Output '没有改动，跳过提交'
  exit 0
}
git -c core.autocrlf=false commit -q -m $Message
Write-Output ('已提交：' + (git log -1 --oneline))
