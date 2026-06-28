param(
  [ValidateSet("auto", "backend", "frontend", "docs", "agents", "devops")]
  [string]$Area = "auto"
)

$ErrorActionPreference = "Stop"

& "$PSScriptRoot\check-agent-files.ps1" -Quiet

Write-Host "RealNest pre-edit hook" -ForegroundColor Cyan
Write-Host "Area: $Area"
Write-Host ""
Write-Host "Required before editing:"
Write-Host "  - Inspect the target file before changing it."
Write-Host "  - Follow existing package and folder patterns."
Write-Host "  - Keep the change scoped."

switch ($Area) {
  "backend" {
    Write-Host "  - Read docs/API_CONTRACT.md for API shape."
    Write-Host "  - Read docs/QUALITY_CHECKLIST.md for backend gates."
    Write-Host "  - Update .agents/CONTEXT.md after dependency, schema, auth, or API changes."
  }
  "frontend" {
    Write-Host "  - Read docs/API_CONTRACT.md before using endpoints."
    Write-Host "  - Use centralized Axios and React Query patterns."
    Write-Host "  - Update .agents/CONTEXT.md after dependency or route changes."
  }
  "agents" {
    Write-Host "  - Keep YAML machine-readable and Markdown human-readable."
    Write-Host "  - Ensure every subagent has owner paths, skills, hooks, and verification."
  }
  "docs" {
    Write-Host "  - Separate planned work from implemented work."
    Write-Host "  - Keep context short and factual."
  }
  "devops" {
    Write-Host "  - Never commit secrets."
    Write-Host "  - Update env examples when env names change."
  }
  default {
    Write-Host "  - If changing server APIs, update docs/API_CONTRACT.md."
    Write-Host "  - If changing env vars, update .env.example files."
    Write-Host "  - If changing architecture decisions, update .agents/CONTEXT.md."
  }
}

