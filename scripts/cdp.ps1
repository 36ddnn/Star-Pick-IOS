param(
  [string]$Expr,
  [string]$Method,
  [string]$Params = '{}',
  [string]$ParamsFile,
  [int]$Port = 9333,
  [int]$TimeoutMs = 8000
)
$ErrorActionPreference = 'Stop'
if ($ParamsFile) { $Params = [IO.File]::ReadAllText($ParamsFile) }
$targets = Invoke-RestMethod ("http://127.0.0.1:{0}/json" -f $Port)
$wsUrl = ($targets | Where-Object { $_.type -eq 'page' } | Select-Object -First 1).webSocketDebuggerUrl
if (-not $wsUrl) { throw 'no page target' }
$ws = New-Object System.Net.WebSockets.ClientWebSocket
$ct = [Threading.CancellationToken]::None
$ws.ConnectAsync([Uri]$wsUrl, $ct).Wait($TimeoutMs) | Out-Null
if ($ws.State -ne 'Open') { throw "ws not open: $($ws.State)" }
if (-not $Method) {
  $Method = 'Runtime.evaluate'
  $Params = @{ expression = $Expr; returnByValue = $true; awaitPromise = $true } | ConvertTo-Json -Compress -Depth 8
}
$msg = @{ id = 1; method = $Method; params = ($Params | ConvertFrom-Json) } | ConvertTo-Json -Compress -Depth 10
$bytes = [Text.Encoding]::UTF8.GetBytes($msg)
$seg = [ArraySegment[byte]]::new($bytes)
$ws.SendAsync($seg, [Net.WebSockets.WebSocketMessageType]::Text, $true, $ct).Wait($TimeoutMs) | Out-Null
$buf = New-Object byte[] 262144
$sb = New-Object Text.StringBuilder
$deadline = (Get-Date).AddMilliseconds($TimeoutMs)
while ((Get-Date) -lt $deadline) {
  $seg2 = [ArraySegment[byte]]::new($buf)
  $t = $ws.ReceiveAsync($seg2, $ct)
  if (-not $t.Wait($TimeoutMs)) { break }
  $r = $t.Result
  [void]$sb.Append([Text.Encoding]::UTF8.GetString($buf, 0, $r.Count))
  if ($r.EndOfMessage) {
    $obj = $sb.ToString() | ConvertFrom-Json
    if ($obj.id -eq 1) {
      if ($obj.error) { 'ERR: ' + ($obj.error | ConvertTo-Json -Compress) }
      elseif ($obj.result.exceptionDetails) {
        'ERR: ' + $obj.result.exceptionDetails.text + ' ' + $obj.result.exceptionDetails.exception.description
      } elseif ($null -ne $obj.result.result) {
        $v = $obj.result.result.value
        if ($null -eq $v) { '(no value) ' + ($obj.result.result.description) } else { $v | ConvertTo-Json -Depth 8 -Compress }
      } else { ($obj.result | ConvertTo-Json -Depth 6 -Compress) }
      break
    }
    [void]$sb.Clear()
  }
}
$ws.Dispose()
