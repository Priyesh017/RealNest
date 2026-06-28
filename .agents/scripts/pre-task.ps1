$ErrorActionPreference = "Stop"

& "$PSScriptRoot\check-agent-files.ps1" -Quiet

Write-Host "RealNest pre-task hook" -ForegroundColor Cyan
Write-Host ""
Write-Host "Read order:"
Write-Host "  1. .agents/CONTEXT.md"
Write-Host "  2. .agents/automation.yaml"
Write-Host "  3. .agents/workflow/workflow.yaml"
Write-Host "  4. .agents/subagents/subagents.yaml"
Write-Host "  5. .agents/skills/skills.yaml"
Write-Host "  6. .agents/hooks/hooks.yaml"
Write-Host ""
Write-Host "Current next task from context:"
$context = Get-Content ".agents\CONTEXT.md"
$start = ($context | Select-String -Pattern "^## Next Recommended Task" | Select-Object -First 1).LineNumber
if ($start) {
  $context | Select-Object -Skip ($start - 1) -First 12 | ForEach-Object { Write-Host "  $_" }
} else {
  Write-Host "  No next task section found. Update .agents/CONTEXT.md." -ForegroundColor Yellow
}

