param(
  [ValidateSet("auto", "backend", "frontend", "docs", "agents", "devops")]
  [string]$Area = "auto"
)

$ErrorActionPreference = "Stop"

& "$PSScriptRoot\check-agent-files.ps1" -Quiet

Write-Host "RealNest post-change hook" -ForegroundColor Cyan
Write-Host "Area: $Area"
Write-Host ""
Write-Host "Update checks:"
Write-Host "  - .agents/CONTEXT.md updated for meaningful decisions or changes."

switch ($Area) {
  "backend" {
    Write-Host "  - docs/API_CONTRACT.md updated if request/response shape changed."
    Write-Host "  - Migration files added if schema changed."
    Write-Host "  - Tests added or updated for new service/controller behavior."
  }
  "frontend" {
    Write-Host "  - API client/types aligned with docs/API_CONTRACT.md."
    Write-Host "  - Loading, error, empty, disabled, and success states considered."
  }
  "agents" {
    Write-Host "  - .agents/README.md read order still correct."
    Write-Host "  - YAML and Markdown files describe the same workflow."
  }
  "devops" {
    Write-Host "  - .env.example files updated."
    Write-Host "  - README setup/deployment notes updated if needed."
  }
  default {
    Write-Host "  - API, env, docs, and context consistency checked."
  }
}

if (Test-Path ".git") {
  Write-Host ""
  Write-Host "Changed files:"
  git status --short
} else {
  Write-Host ""
  Write-Host "Git repository not initialized at workspace root." -ForegroundColor Yellow
}

