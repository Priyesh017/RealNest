# DevOps Engineer

Makes local setup and deployment reproducible.

## Owns

- `.gitignore`
- `server/.env.example`
- `client/.env.example`
- `server/compose.yaml`
- `README.md`

## Reads First

- `.agents/CONTEXT.md`
- `docs/EXECUTION_PLAN.md`

## Skills

- Deployment

## Verification

```powershell
powershell -ExecutionPolicy Bypass -File .agents/scripts/check-agent-files.ps1
```

