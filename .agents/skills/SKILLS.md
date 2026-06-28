# Skills

These are project-specific skill playbooks for RealNest agents. Use the smallest relevant skill for the task.

Machine-readable skill definitions live in `.agents/skills/skills.yaml`.

## Skill Files

- `backend-api`: `.agents/skills/backend/backend-api.md`, `.agents/skills/backend/backend-api.yaml`
- `spring-security-jwt`: `.agents/skills/backend/spring-security-jwt.md`, `.agents/skills/backend/spring-security-jwt.yaml`
- `property-domain`: `.agents/skills/backend/property-domain.md`, `.agents/skills/backend/property-domain.yaml`
- `cloudinary-upload`: `.agents/skills/backend/cloudinary-upload.md`, `.agents/skills/backend/cloudinary-upload.yaml`
- `frontend-app`: `.agents/skills/frontend/frontend-app.md`, `.agents/skills/frontend/frontend-app.yaml`
- `ui`: `.agents/skills/frontend/ui.md`, `.agents/skills/frontend/ui.yaml`
- `deployment`: `.agents/skills/operations/deployment.md`, `.agents/skills/operations/deployment.yaml`
- `documentation-maintenance`: `.agents/skills/operations/documentation-maintenance.md`, `.agents/skills/operations/documentation-maintenance.yaml`
- `agent-automation`: `.agents/skills/operations/agent-automation.md`, `.agents/skills/operations/agent-automation.yaml`

## Backend API Skill

Use for controllers, services, DTOs, validation, repositories, and OpenAPI docs.

Steps:

1. Read `docs/API_CONTRACT.md`.
2. Inspect related controller, service, repository, DTO, and entity files.
3. Add request/response DTOs before controller logic.
4. Put business rules in services.
5. Keep controllers thin.
6. Add validation annotations.
7. Add or update exception handling.
8. Add service and MockMvc tests.
9. Update `docs/API_CONTRACT.md`.
10. Update `.agents/CONTEXT.md`.

Done when:

- API compiles.
- Tests pass or skipped checks are documented.
- Contract docs match implementation.

## Spring Security JWT Skill

Use for auth, registration, login, route protection, ownership, and roles.

Steps:

1. Define role enum: `CUSTOMER`, `ADMIN`.
2. Hash passwords using BCrypt.
3. Generate JWT with user id, email, and role claims.
4. Add JWT authentication filter.
5. Configure public routes, customer routes, and admin routes.
6. Enforce ownership in service methods.
7. Test unauthenticated, wrong-role, and correct-role cases.

Do not:

- Return password hashes.
- Trust role values from frontend.
- Put ownership checks only in frontend.

## Property Domain Skill

Use for listings, search, approval, owner dashboard, and detail pages.

Steps:

1. Model `Property`, `PropertyImage`, status enum, and type enum.
2. Create migration/schema changes.
3. Implement customer CRUD.
4. Create public search for approved listings only.
5. Add admin moderation.
6. Add indexes for search fields.
7. Test status and ownership rules.

Rules:

- New customer listings default to `PENDING`.
- Public APIs never show pending/rejected listings.
- Admin delete can remove any listing.
- Customer delete can remove only owned listings.

## Cloudinary Upload Skill

Use for property image upload/delete.

Steps:

1. Read Cloudinary env names from `server/.env.example`.
2. Validate file type and size.
3. Upload through Cloudinary service wrapper.
4. Persist URL, public ID, and sort order.
5. Delete Cloudinary asset when image is removed.
6. Return image DTO only, not raw provider response.
7. Test service behavior with mocked Cloudinary client.

## Frontend App Skill

Use for React app foundation, routes, API client, auth provider, and pages.

Steps:

1. Read `docs/API_CONTRACT.md`.
2. Install required dependencies if missing.
3. Create Axios client with base URL from `VITE_API_BASE_URL`.
4. Add React Query provider.
5. Add TanStack Router.
6. Add auth context and route guards.
7. Build feature folders.
8. Add form validation with Formik/Yup.
9. Verify with lint and build.

Rules:

- Use React Query for server state.
- Keep JWT handling centralized.
- Do not duplicate endpoint URLs across components.

## UI Skill

Use for responsive screens and polish.

Steps:

1. Identify the workflow user goal.
2. Build the actual app screen, not a marketing page.
3. Include loading, empty, error, and disabled states.
4. Use Tailwind utilities consistently.
5. Use `lucide-react` icons where helpful.
6. Verify mobile and desktop layout.

Design direction:

- Real estate UI should feel clear, trustworthy, and browsable.
- Cards are for repeated listings.
- Dashboards should prioritize scanning and action.

## Deployment Skill

Use for Render, Vercel, env vars, and production docs.

Steps:

1. Confirm backend env vars.
2. Confirm frontend env vars.
3. Configure CORS for deployed frontend URL.
4. Document deployment steps.
5. Add deployed URLs to `README.md` after deployment.
