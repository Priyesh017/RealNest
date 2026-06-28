# Workflow

This workflow keeps Antigravity agents coordinated without excessive context usage.

Machine-readable workflow gates live in `.agents/workflow/workflow.yaml`.

## Operating Loop

1. Read `.agents/CONTEXT.md`.
2. Pick the next task from `docs/EXECUTION_PLAN.md`.
3. Choose one subagent from `.agents/subagents/SUBAGENTS.md`.
4. Choose one or two skills from `.agents/skills/SKILLS.md`.
5. Run hooks from `.agents/hooks/HOOKS.md`.
6. Make scoped changes.
7. Verify with the smallest relevant command.
8. Update context.
9. Handoff with changed files, verification, risks, and next task.

## Phase Gates

### Phase 0: Repo Hygiene

Required before feature work:

- Root `.gitignore`.
- Env examples.
- Dependency/version decision.
- Git initialized by user or agent if requested.

### Phase 1: Backend Foundation

Required before auth:

- Backend starts.
- Profiles/env config exist.
- Exception handler exists.
- Swagger works.

### Phase 2: Auth

Required before property UI:

- Register works.
- Login returns JWT.
- `/api/auth/me` works.
- Admin routes reject customer tokens.

### Phase 3: Properties

Required before public frontend:

- Customer CRUD works.
- Ownership checks work.
- Public search only returns approved listings.
- Admin approval works.

### Phase 4: Uploads

Required before polished property forms:

- Cloudinary upload works.
- Image metadata persists.
- Delete removes DB row and Cloudinary asset.

### Phase 5: Frontend Foundation

Required before feature pages:

- Router exists.
- API client exists.
- Query client exists.
- Auth provider exists.
- Protected routes work.

### Phase 6: Customer UI

Required before final deployment:

- Register/login UI works.
- Search and detail pages work.
- Dashboard works.
- Create/edit/delete listing works.

### Phase 7: Admin UI

Required before final deployment:

- User management works.
- Listing moderation works.
- Role-aware navigation works.

### Phase 8: Deployment And QA

Required for submission:

- Backend tests pass.
- Frontend build passes.
- Deployment docs are complete.
- GitHub repo is pushed.

## Handoff Format

```text
Subagent:
- ...

Skills used:
- ...

Changed:
- ...

Verified:
- ...

Context updated:
- Yes/No

Risks:
- ...

Next:
- ...
```
