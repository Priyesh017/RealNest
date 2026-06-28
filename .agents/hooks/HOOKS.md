# Hooks

These are lightweight agent hooks. They are not executable scripts yet; they are mandatory checklists to run at specific moments.

Machine-readable hook config now lives in `.agents/hooks/hooks.yaml`.
Runnable implementations live in `.agents/scripts/`.

## Before Starting Any Task

- Run `powershell -ExecutionPolicy Bypass -File .agents/scripts/pre-task.ps1`.
- Read `.agents/CONTEXT.md`.
- Identify the active phase from `docs/EXECUTION_PLAN.md`.
- Read only the relevant files for the assigned task.
- Check whether the requested work changes API contracts, env vars, routes, or database schema.

## Before Editing Files

- Run `powershell -ExecutionPolicy Bypass -File .agents/scripts/pre-edit.ps1 -Area auto`.
- Inspect the target file.
- Check for existing patterns in neighboring files.
- Decide the smallest scoped change.
- If editing backend API shape, open `docs/API_CONTRACT.md`.
- If editing agent behavior, open `.agents/README.md`.

## After Editing Backend

- Update DTO/API docs when endpoint shape changes.
- Add or update tests for service/controller behavior.
- Run the smallest relevant backend verification:
  - `cd server`
  - `./mvnw test`

## After Editing Frontend

- Keep API types aligned with `docs/API_CONTRACT.md`.
- Confirm loading, empty, error, and success states.
- Run:
  - `cd client`
  - `npm run lint`
  - `npm run build`

## Before Handoff

- Run the relevant verification hook from `.agents/hooks/hooks.yaml`.
- Update `.agents/CONTEXT.md`.
- Summarize changed files.
- List commands actually run.
- List risks or skipped checks.
- Recommend the next task.
