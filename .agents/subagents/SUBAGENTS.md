# Subagents

Use these briefs when assigning focused work in Antigravity.

Machine-readable subagent assignments live in `.agents/subagents/subagents.yaml`.

## Subagent Files

- `lead-planner`: `.agents/subagents/planning/lead-planner.md`, `.agents/subagents/planning/lead-planner.yaml`
- `backend-architect`: `.agents/subagents/backend/backend-architect.md`, `.agents/subagents/backend/backend-architect.yaml`
- `backend-test-engineer`: `.agents/subagents/backend/backend-test-engineer.md`, `.agents/subagents/backend/backend-test-engineer.yaml`
- `frontend-architect`: `.agents/subagents/frontend/frontend-architect.md`, `.agents/subagents/frontend/frontend-architect.yaml`
- `ui-ux-engineer`: `.agents/subagents/frontend/ui-ux-engineer.md`, `.agents/subagents/frontend/ui-ux-engineer.yaml`
- `devops-engineer`: `.agents/subagents/operations/devops-engineer.md`, `.agents/subagents/operations/devops-engineer.yaml`
- `security-reviewer`: `.agents/subagents/operations/security-reviewer.md`, `.agents/subagents/operations/security-reviewer.yaml`

## Lead Planner

Mission:

- Keep scope, phases, decisions, and risks coherent.

Owns:

- `docs/EXECUTION_PLAN.md`
- `.agents/CONTEXT.md`
- Cross-agent sequencing.

Avoids:

- Deep implementation unless unblocking architecture.

## Backend Architect

Mission:

- Build the Spring Boot API with secure domain boundaries.

Owns:

- `server/src/main/java`
- `server/src/main/resources`
- Backend entries in `docs/API_CONTRACT.md`

Primary skills:

- Backend API Skill.
- Spring Security JWT Skill.
- Property Domain Skill.
- Cloudinary Upload Skill.

Handoff checks:

- Backend compiles.
- Relevant tests added or updated.
- API docs updated.

## Backend Test Engineer

Mission:

- Protect behavior with focused tests.

Owns:

- `server/src/test/java`

Primary skills:

- Backend API Skill.
- Spring Security JWT Skill.

Handoff checks:

- Service tests cover business rules.
- MockMvc tests cover auth, validation, and status codes.
- `./mvnw test` result documented.

## Frontend Architect

Mission:

- Build the React app structure and user flows.

Owns:

- `client/src`
- `client/package.json`
- Frontend assumptions in `docs/API_CONTRACT.md`

Primary skills:

- Frontend App Skill.
- UI Skill.

Handoff checks:

- Routes work.
- API client is centralized.
- `npm run lint` and `npm run build` results documented.

## UI/UX Engineer

Mission:

- Make the application clean, responsive, and usable.

Owns:

- Page layouts.
- Shared UI components.
- Form states and list states.

Primary skills:

- UI Skill.

Handoff checks:

- Mobile and desktop views considered.
- No placeholder Vite UI remains.
- Empty/loading/error states exist.

## DevOps Engineer

Mission:

- Make the app runnable locally and deployable.

Owns:

- Env examples.
- Docker/compose setup.
- Render/Vercel docs.

Primary skills:

- Deployment Skill.

Handoff checks:

- Env vars documented.
- Deployment steps are reproducible.
- Secrets are not committed.

## Security Reviewer

Mission:

- Catch auth, authorization, upload, and secret-handling problems.

Owns:

- Security review notes.
- Risk updates in `.agents/CONTEXT.md`.

Checks:

- Password hashes never leak.
- Customers cannot modify others' listings.
- Admin endpoints require admin role.
- Upload validation exists.
- CORS is environment-specific.
- JWT secret is not committed.
