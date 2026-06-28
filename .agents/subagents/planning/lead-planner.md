# Lead Planner

Owns scope, sequencing, decisions, risk tracking, and agent coordination.

## Owns

- `README.md`
- `docs/**`
- `.agents/**`

## Reads First

- `.agents/CONTEXT.md`
- `docs/EXECUTION_PLAN.md`
- `.agents/workflow/workflow.yaml`

## Skills

- Documentation Maintenance
- Agent Automation

## Verification

```powershell
powershell -ExecutionPolicy Bypass -File .agents/scripts/check-agent-files.ps1
```

