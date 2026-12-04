<#
.SYNOPSIS
  Install SPI Watch spike 2 (app-tier probe + session probe) into the Copilot app.

.EXAMPLE
  ./install.ps1              # install both packages (app tier ^0.3.0, with attention)
  ./install.ps1 -Tier02      # fallback: app tier ^0.2.0 without attention, if ^0.3.0 is rejected
  ./install.ps1 -Uninstall   # remove both packages (keeps the probe log)
  ./install.ps1 -ClearLog    # also delete the probe log before installing
#>
param(
    [switch]$Tier02,
    [switch]$Uninstall,
    [switch]$ClearLog
)
$ErrorActionPreference = 'Stop'

$copilotHome = if ($env:COPILOT_HOME) { $env:COPILOT_HOME } else { Join-Path $HOME '.copilot' }
$extensions = Join-Path $copilotHome 'extensions'
$dataDir = Join-Path $copilotHome 'extension-data\spi-watch-probe'
$appTarget = Join-Path $extensions 'spi-watch-probe-app'
$sessionTarget = Join-Path $extensions 'spi-watch-probe-session'

foreach ($target in @($appTarget, $sessionTarget)) {
    if (Test-Path $target) { Remove-Item -Recurse -Force -Confirm:$false $target; Write-Host "Removed $target" }
}
if ($Uninstall) {
    Write-Host "Probe log kept in $dataDir"
    return
}
if ($ClearLog -and (Test-Path $dataDir)) { Remove-Item -Recurse -Force -Confirm:$false $dataDir; Write-Host "Cleared $dataDir" }

New-Item -ItemType Directory -Force $appTarget, $sessionTarget | Out-Null
Copy-Item (Join-Path $PSScriptRoot 'app\*') $appTarget
Copy-Item (Join-Path $PSScriptRoot 'session\*') $sessionTarget

if ($Tier02) {
    $manifestPath = Join-Path $appTarget 'manifest.json'
    $manifest = Get-Content $manifestPath -Raw | ConvertFrom-Json
    $manifest.engines.'github-app' = '^0.2.0'
    foreach ($canvas in $manifest.activations[0].contributes.canvases) { $canvas.PSObject.Properties.Remove('attention') }
    $manifest | ConvertTo-Json -Depth 20 | Set-Content -Encoding utf8 $manifestPath
    Write-Host 'App tier set to ^0.2.0 without attention.'
}

Write-Host "Installed $appTarget"
Write-Host "Installed $sessionTarget"
Write-Host ''
Write-Host 'Next: quit and restart the Copilot app, then follow spike2/RUN-SHEET.md.'
