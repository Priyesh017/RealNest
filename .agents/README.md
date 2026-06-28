# RealNest Agents

This folder is the Antigravity-friendly operating manual for RealNest.

## Read Order

1. `CONTEXT.md`
2. `automation.yaml`
3. `workflow/workflow.yaml`
4. `subagents/subagents.yaml`
5. `skills/skills.yaml`
6. `hooks/hooks.yaml`

## Purpose

- `CONTEXT.md`: living source of truth.
- `automation.yaml`: machine-readable entrypoint for routing, policies, and hook order.
- `subagents/`: role definitions and task boundaries.
- `skills/`: reusable implementation playbooks.
- `workflow/`: phase flow, handoffs, and quality gates.
- `hooks/`: pre-task, pre-edit, pre-commit, and handoff checks.
- `scripts/`: runnable PowerShell hook implementations.

## Quick Commands

```powershell
powershell -ExecutionPolicy Bypass -File .agents/scripts/pre-task.ps1
powershell -ExecutionPolicy Bypass -File .agents/scripts/pre-edit.ps1 -Area backend
powershell -ExecutionPolicy Bypass -File .agents/scripts/post-change.ps1 -Area backend
powershell -ExecutionPolicy Bypass -File .agents/scripts/verify.ps1 -Area agents
powershell -ExecutionPolicy Bypass -File .agents/scripts/handoff-template.ps1
```

Use `verify.ps1 -Area backend` for backend tests and `verify.ps1 -Area frontend` for frontend lint/build.

## File Layout Rule

`skills.yaml` and `subagents.yaml` are registries. Each skill and subagent also has its own file:

- `.agents/skills/backend/backend-api.md`
- `.agents/skills/backend/backend-api.yaml`
- `.agents/skills/frontend/frontend-app.md`
- `.agents/skills/frontend/frontend-app.yaml`
- `.agents/subagents/backend/backend-architect.md`
- `.agents/subagents/backend/backend-architect.yaml`
- `.agents/subagents/frontend/frontend-architect.md`
- `.agents/subagents/frontend/frontend-architect.yaml`

Add new automation units as individual files, then register them in the matching index.
