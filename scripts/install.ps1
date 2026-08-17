# ⚡ 3D Graphics & R3F Agent Skills PowerShell Installer (Windows)

param (
    [string]$Target = "all"
)

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Write-Host "🚀 Installing 38 Three.js & R3F Agent Skills (Target: $Target)..." -ForegroundColor Cyan
node "$scriptDir\install-skills.js" --target="$Target"
