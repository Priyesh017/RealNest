# Backend API Skill

Use for controllers, services, repositories, DTOs, validation, centralized exceptions, and OpenAPI documentation.

## Required Reads

- `docs/API_CONTRACT.md`
- `docs/QUALITY_CHECKLIST.md`

## Workflow

1. Inspect the target files.
2. Add request and response DTOs before controller logic.
3. Keep controllers thin.
4. Put business rules and authorization checks in services.
5. Validate request bodies with `@Valid`.
6. Return centralized error responses.
7. Add or update service and MockMvc tests.
8. Update `docs/API_CONTRACT.md` when endpoint shape changes.
9. Update `.agents/CONTEXT.md`.

## Done When

- Backend compiles.
- Relevant tests pass or skipped checks are documented.
- API contract matches implementation.

