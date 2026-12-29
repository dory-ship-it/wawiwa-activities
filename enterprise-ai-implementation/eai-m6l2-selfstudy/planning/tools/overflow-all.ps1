# The kit's overflow test, three processes at a time, each on its own share of the states (it is slow). Run in the background.
# powershell -File planning\tools\overflow-all.ps1 "O3,C3,B3" 6     Results: planning\shots-look\ov-<share>.txt
param([string]$Only, [int]$Parts = 6)
$root = Split-Path (Split-Path $PSScriptRoot); Set-Location $root
Get-ChildItem planning\shots-look\ov-*.txt -ErrorAction SilentlyContinue | Remove-Item
$queue = [Collections.Queue]::new([int[]](0..($Parts - 1))); $running = @()
while ($queue.Count -or $running.Count) {
  while ($queue.Count -and $running.Count -lt 3) {
    $k = $queue.Dequeue()
    $running += Start-Job -ArgumentList $root, $Only, $k, $Parts { param($r, $o, $k, $n) Set-Location $r; $env:STATE_PART = "$k/$n"; $a = @('tools/check-overflow.mjs'); if ($o) { $a += "--only=$o" }; node @a *> "planning\shots-look\ov-$k.txt" }
  }
  $done = Wait-Job -Job $running -Any; $running = @($running | Where-Object { $_.Id -ne $done.Id }); Remove-Job $done
}
Get-ChildItem planning\shots-look\ov-*.txt | ForEach-Object { "== $($_.Name)"; Get-Content $_.FullName | Select-String 'problem|FAIL|WARN|clean|passed|failed|CPY|LAY|ACC' | Select-Object -First 25 | ForEach-Object { $_.Line } }