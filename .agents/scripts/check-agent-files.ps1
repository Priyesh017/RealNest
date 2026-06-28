param(
  [switch]$Quiet
)

$ErrorActionPreference = "Stop"
$root = Resolve-Path (Join-Path $PSScriptRoot "..\..")

$requiredFiles = @(
  ".agents\README.md",
  ".agents\CONTEXT.md",
  ".agents\AGENTS.md",
  ".agents\automation.yaml",
  ".agents\hooks\HOOKS.md",
  ".agents\hooks\hooks.yaml",
  ".agents\skills\SKILLS.md",
  ".agents\skills\skills.yaml",
  ".agents\skills\backend\backend-api.yaml",
  ".agents\skills\backend\backend-api.md",
  ".agents\skills\backend\spring-security-jwt.yaml",
  ".agents\skills\backend\spring-security-jwt.md",
  ".agents\skills\backend\property-domain.yaml",
  ".agents\skills\backend\property-domain.md",
  ".agents\skills\backend\cloudinary-upload.yaml",
  ".agents\skills\backend\cloudinary-upload.md",
  ".agents\skills\frontend\frontend-app.yaml",
  ".agents\skills\frontend\frontend-app.md",
  ".agents\skills\frontend\ui.yaml",
  ".agents\skills\frontend\ui.md",
  ".agents\skills\operations\deployment.yaml",
  ".agents\skills\operations\deployment.md",
  ".agents\skills\operations\documentation-maintenance.yaml",
  ".agents\skills\operations\documentation-maintenance.md",
  ".agents\skills\operations\agent-automation.yaml",
  ".agents\skills\operations\agent-automation.md",
  ".agents\subagents\SUBAGENTS.md",
  ".agents\subagents\subagents.yaml",
  ".agents\subagents\planning\lead-planner.yaml",
  ".agents\subagents\planning\lead-planner.md",
  ".agents\subagents\backend\backend-architect.yaml",
  ".agents\subagents\backend\backend-architect.md",
  ".agents\subagents\backend\backend-test-engineer.yaml",
  ".agents\subagents\backend\backend-test-engineer.md",
  ".agents\subagents\frontend\frontend-architect.yaml",
  ".agents\subagents\frontend\frontend-architect.md",
  ".agents\subagents\frontend\ui-ux-engineer.yaml",
  ".agents\subagents\frontend\ui-ux-engineer.md",
  ".agents\subagents\operations\devops-engineer.yaml",
  ".agents\subagents\operations\devops-engineer.md",
  ".agents\subagents\operations\security-reviewer.yaml",
  ".agents\subagents\operations\security-reviewer.md",
  ".agents\workflow\WORKFLOW.md",
  ".agents\workflow\workflow.yaml",
  "docs\PROJECT_BRIEF.md",
  "docs\ARCHITECTURE.md",
  "docs\EXECUTION_PLAN.md",
  "docs\API_CONTRACT.md",
  "docs\QUALITY_CHECKLIST.md"
)

$missing = @()
foreach ($file in $requiredFiles) {
  $path = Join-Path $root $file
  if (-not (Test-Path $path)) {
    $missing += $file
  }
}

if ($missing.Count -gt 0) {
  Write-Host "Missing required agent files:" -ForegroundColor Red
  $missing | ForEach-Object { Write-Host " - $_" -ForegroundColor Red }
  exit 1
}

if (-not $Quiet) {
  Write-Host "Agent automation files are present." -ForegroundColor Green
}
