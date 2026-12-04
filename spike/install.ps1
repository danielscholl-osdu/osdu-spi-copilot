<#
.SYNOPSIS
  Build and install the SPI Watch spike as a user-scoped Copilot extension.

.EXAMPLE
  ./install.ps1                 # main spike only
  ./install.ps1 -WithEnvProbe   # also install the P14 credential-prompt probe
  ./install.ps1 -Uninstall      # remove both spike extensions (keeps recorded probe data)
#>
param(
    [switch]$WithEnvProbe,
    [switch]$Uninstall,
    [switch]$SkipBuild
)
$ErrorActionPreference = 'Stop'

$copilotHome = if ($env:COPILOT_HOME) { $env:COPILOT_HOME } else { Join-Path $HOME '.copilot' }
$extensions = Join-Path $copilotHome 'extensions'
$names = @('spi-watch-spike', 'spi-watch-spike-env')

if ($Uninstall) {
    foreach ($n in $names) {
        $target = Join-Path $extensions $n
        if (Test-Path $target) { Remove-Item -Recurse -Force -Confirm:$false $target; Write-Host "Removed $target" }
    }
    Write-Host "Probe data kept in $(Join-Path $copilotHome 'extension-data\spi-watch-spike')"
    return
}

Push-Location $PSScriptRoot
try {
    if (-not $SkipBuild) {
        if (-not (Test-Path 'node_modules')) { npm install --no-fund --no-audit }
        node build.mjs
    }
    New-Item -ItemType Directory -Force $extensions | Out-Null
    $install = @('spi-watch-spike') + $(if ($WithEnvProbe) { @('spi-watch-spike-env') } else { @() })
    foreach ($n in $install) {
        $target = Join-Path $extensions $n
        if (Test-Path $target) { Remove-Item -Recurse -Force -Confirm:$false $target }
        Copy-Item -Recurse (Join-Path 'dist' $n) $target
        Write-Host "Installed $target"
    }
}
finally { Pop-Location }

Write-Host ''
Write-Host 'Next: in the Copilot app, ask "Reload my extensions", then "open the SPI Watch spike canvas".'
Write-Host 'Follow docs/spike-results.md to run the probes.'
