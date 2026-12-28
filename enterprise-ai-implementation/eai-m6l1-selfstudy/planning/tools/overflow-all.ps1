# The kit's overflow test on a list of screens, two processes at a time (it is slow). Run in the background.
# powershell -File planning\tools\overflow-all.ps1 "O4,A1" "B2,C2" ...  Results: planning\shots-look\ov-<first screen>.txt
param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Groups)
$root = Split-Path (Split-Path $PSScriptRoot)
Set-Location $root
$queue = [Collections.Queue]::new($Groups); $running = @()
while ($queue.Count -or $running.Count) {
  while ($queue.Count -and $running.Count -lt 2) {
    $g = $queue.Dequeue(); $name = $g.Split(',')[0]
    $running += Start-Job -ArgumentList $root, $g, $name { param($r, $g, $n) Set-Location $r; node tools/check-overflow.mjs "--only=$g" *> "planning\shots-look\ov-$n.txt" }
  }
  $done = Wait-Job -Job $running -Any; $running = @($running | Where-Object { $_.Id -ne $done.Id }); Remove-Job $done
}
Get-ChildItem planning\shots-look\ov-*.txt | ForEach-Object { "== $($_.Name)"; Get-Content $_.FullName | Select-String 'problem|FAIL|WARN|clean|passed|failed' | Select-Object -First 25 | ForEach-Object { $_.Line } }
