<#
  keep-site.ps1 -- keep the local courseware site alive.

  Why: this machine reaps background processes, so the site dies on its own
  and every card on the page turns into a broken image. Hand it to Windows
  Task Scheduler instead:
    * starts at logon
    * restarts the moment the process exits (up to 999 times)
    * re-checks every 2 minutes and revives it if it is gone

  NOTE: keep this file pure ASCII. Windows PowerShell 5.1 reads .ps1 as ANSI,
  so hard-coded Chinese paths would be mangled.

  Usage:
    powershell -ExecutionPolicy Bypass -File tools\keep-site.ps1          # install
    powershell -ExecutionPolicy Bypass -File tools\keep-site.ps1 -Remove  # uninstall
#>
param([switch]$Remove)

$TaskName = 'LeqixiangCourseLibrary'

# tools/ -> 几何课件/ -> 逆反项目/
$GeoRoot  = Split-Path -Parent $PSScriptRoot
$WorkRoot = Split-Path -Parent $GeoRoot
$ServerDir = Join-Path $WorkRoot 'student-class\server'
$ServerJs  = Join-Path $ServerDir 'server.mjs'

# find node: bundled .tools copy first, then PATH
$Node = $null
$bundled = Get-ChildItem (Join-Path $WorkRoot '.tools') -Filter 'node.exe' -Recurse -ErrorAction SilentlyContinue |
           Select-Object -First 1
if ($bundled) { $Node = $bundled.FullName } else { $Node = (Get-Command node -ErrorAction SilentlyContinue).Source }

if ($Remove) {
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
    Write-Output "uninstalled task: $TaskName"
    return
}

if (-not $Node)               { Write-Error "node.exe not found"; exit 1 }
if (-not (Test-Path $ServerJs)) { Write-Error "server.mjs not found: $ServerJs"; exit 1 }

$action = New-ScheduledTaskAction -Execute $Node -Argument 'server.mjs' -WorkingDirectory $ServerDir
$trig1  = New-ScheduledTaskTrigger -AtLogOn
$trig2  = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) `
            -RepetitionInterval (New-TimeSpan -Minutes 2)
$settings = New-ScheduledTaskSettingsSet `
    -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries `
    -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) `
    -ExecutionTimeLimit ([TimeSpan]::Zero) `
    -MultipleInstances IgnoreNew -StartWhenAvailable

Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger @($trig1, $trig2) `
    -Settings $settings -Description 'Local courseware site on port 4173; auto-restart' -Force | Out-Null

Start-ScheduledTask -TaskName $TaskName
Start-Sleep -Seconds 5
$listen = Get-NetTCPConnection -LocalPort 4173 -State Listen -ErrorAction SilentlyContinue
Write-Output ("task installed and started: {0}" -f $TaskName)
Write-Output ("node: {0}" -f $Node)
Write-Output ("port 4173: {0}" -f $(if ($listen) { 'listening (pid ' + $listen.OwningProcess + ')' } else { 'not up yet -- check student-class\server\server.out.log' }))
Write-Output 'uninstall: powershell -ExecutionPolicy Bypass -File tools\keep-site.ps1 -Remove'
Write-Output 'manual start: double-click student-class\server\start-site.bat'
