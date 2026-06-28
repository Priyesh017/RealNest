# RealNest

RealNest is a full-stack real estate listing platform with a Spring Boot backend and React frontend. It supports customer property listing workflows, public search and detail pages, admin approval, user management, JWT authentication, Cloudinary image uploads, PostgreSQL persistence, and Redis-backed performance/session support where useful.

## Repository Layout

```text
RealNest/
  server/      Spring Boot API
  client/      React + Vite UI
  docs/        Product, architecture, workflow, and implementation plan
  .agents/     Antigravity-friendly agent instructions and context
```

## Start Here

Agents and contributors should read these files in order:

1. `docs/PROJECT_BRIEF.md`
2. `docs/ARCHITECTURE.md`
3. `docs/EXECUTION_PLAN.md`
4. `.agents/AGENTS.md`
5. `.agents/CONTEXT.md`

Keep `.agents/CONTEXT.md` updated after every meaningful change.

