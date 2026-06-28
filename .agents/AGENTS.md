# RealNest Antigravity Agent Guide

For the expanded Antigravity structure, start with `.agents/README.md`.

Dedicated files:

- Automation entrypoint: `.agents/automation.yaml`
- Hooks: `.agents/hooks/HOOKS.md`
- Hooks YAML: `.agents/hooks/hooks.yaml`
- Skills: `.agents/skills/SKILLS.md`
- Skills YAML: `.agents/skills/skills.yaml`
- Subagents: `.agents/subagents/SUBAGENTS.md`
- Subagents YAML: `.agents/subagents/subagents.yaml`
- Workflow: `.agents/workflow/WORKFLOW.md`
- Workflow YAML: `.agents/workflow/workflow.yaml`
- Runnable scripts: `.agents/scripts/*.ps1`

This file defines suggested agents, subagents, responsibilities, and handoff rules for building RealNest with low token waste.

## Global Rules For All Agents

- Read `.agents/CONTEXT.md` first.
- Read only the docs needed for the task.
- Inspect target files before editing.
- Keep changes scoped to the assigned task.
- Update `.agents/CONTEXT.md` after meaningful changes.
- Update `docs/API_CONTRACT.md` when API request or response shapes change.
- Run the smallest relevant verification command before handoff.
- Do not invent implemented behavior. Mark planned work as planned.
- **Async State Navigation**: Always use returned API payloads directly for immediate route navigation instead of relying on asynchronous React context state.
- **Data Integrity & Presets**: Never create overlapping or equal min/max filter preset ranges. Never hardcode fake fallback numbers for null fields (display `—` instead).
- **UI/UX Consistency**: Never mix inline JS mouse handlers with CSS transition classes on hover elements. Avoid `overflow-x-auto` on sticky bar parents containing absolute dropdown popovers. Use custom toast utilities instead of native browser `alert()`.

## Lead Planner Agent

Purpose:

- Own roadmap, acceptance criteria, sequencing, and risk tracking.

Reads:

- `docs/PROJECT_BRIEF.md`
- `docs/EXECUTION_PLAN.md`
- `.agents/CONTEXT.md`

Outputs:

- Updated milestones.
- Updated risks and decisions in `.agents/CONTEXT.md`.

Avoid:

- Editing implementation files unless coordinating a cross-cutting change.

## Backend Architect Agent

Purpose:

- Own backend package structure, domain modeling, security boundaries, API consistency, and persistence.

Reads:

- `docs/ARCHITECTURE.md`
- `docs/API_CONTRACT.md`
- `server/pom.xml`
- `server/src/main/resources/application.yaml`

Primary tasks:

- Configure Spring Security and JWT.
- Implement entities, repositories, services, controllers, DTOs, mappers.
- Add centralized exceptions and validation.
- Add migrations.

Verification:

- `cd server`
- `./mvnw test`

## Backend Test Agent

Purpose:

- Add focused JUnit 5, Mockito, and MockMvc tests.

Reads:

- Target service/controller files.
- `docs/QUALITY_CHECKLIST.md`

Primary tasks:

- Unit test service rules.
- MockMvc test REST APIs and security.
- Add test data builders.

Verification:

- `cd server`
- `./mvnw test`

## Frontend Architect Agent

Purpose:

- Own React app structure, routing, server state, auth state, and UI consistency.

Reads:

- `docs/ARCHITECTURE.md`
- `docs/API_CONTRACT.md`
- `client/package.json`

Primary tasks:

- Add TanStack Router, React Query, Axios, Tailwind, Formik, Yup.
- Implement route guards.
- Build public, customer, and admin pages.
- Keep API client types aligned with backend contract.

Verification:

- `cd client`
- `npm run lint`
- `npm run build`

## UI/UX Agent

Purpose:

- Make the application usable, responsive, and domain-appropriate.

Reads:

- Existing frontend components and CSS.
- `docs/PROJECT_BRIEF.md`

Primary tasks:

- Design listing cards, dashboard tables, forms, filters, and detail pages.
- Ensure loading, error, empty, and disabled states exist.
- Verify mobile and desktop layouts.

Verification:

- Browser check for key flows.
- `npm run build`

## DevOps Agent

Purpose:

- Own environment configuration, deployment, and documentation.

Reads:

- `docs/EXECUTION_PLAN.md`
- Provider deployment docs as needed.

Primary tasks:

- Add `.env.example` files.
- Configure Render backend deployment.
- Configure Vercel frontend deployment.
- Document environment variables and deployed URLs.

Verification:

- Backend starts with production-like env.
- Frontend points to configured API URL.

## Security Review Agent

Purpose:

- Review auth, authorization, upload, CORS, and secret handling.

Reads:

- Security config.
- Auth service/filter.
- Upload service.
- Admin controllers.

Checks:

- No password hash leakage.
- No customer can modify another customer's property.
- Admin endpoints require admin role.
- Uploads validate file type and size.
- CORS is restricted per environment.
- Secrets are not committed.

## Handoff Template

Use this at the end of each agent task:

```text
Changed:
- ...

Verified:
- ...

Updated context:
- Yes/No

Next recommended task:
- ...

Known risks:
- ...
```
