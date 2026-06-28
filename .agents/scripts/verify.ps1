param(
  [ValidateSet("all", "agents", "backend", "frontend")]
  [string]$Area = "all",
  [switch]$SkipProjectCommands
)

$ErrorActionPreference = "Stop"

& "$PSScriptRoot\check-agent-files.ps1"

function Invoke-Step {
  param(
    [string]$Name,
    [scriptblock]$Command
  )

  Write-Host ""
  Write-Host "== $Name ==" -ForegroundColor Cyan
  & $Command
}

if ($Area -eq "agents" -or $Area -eq "all") {
  Invoke-Step "Agent file check" {
    & "$PSScriptRoot\check-agent-files.ps1"
  }
}

if ($SkipProjectCommands) {
  Write-Host ""
  Write-Host "Project verification commands skipped by flag." -ForegroundColor Yellow
  exit 0
}

if ($Area -eq "backend" -or $Area -eq "all") {
  Invoke-Step "Backend tests" {
    Push-Location "server"
    try {
      .\mvnw.cmd test
    } finally {
      Pop-Location
    }
  }
}

if ($Area -eq "frontend" -or $Area -eq "all") {
  Invoke-Step "Frontend lint" {
    Push-Location "client"
    try {
      npm run lint
    } finally {
      Pop-Location
    }
  }

  Invoke-Step "Frontend build" {
    Push-Location "client"
    try {
      npm run build
    } finally {
      Pop-Location
    }
  }
}

