# Quality Checklist

## Backend

- Use DTOs for all request and response payloads.
- Never return entities directly from controllers.
- Validate incoming request bodies with `@Valid`.
- Keep business authorization checks in services.
- Use `@ControllerAdvice` for all expected errors.
- Keep secrets in environment variables.
- Hash passwords with BCrypt.
- Add pagination to list endpoints.
- Add indexes for search and ownership fields.
- Document endpoints with OpenAPI annotations only where auto-generated docs are unclear.

## Frontend

- Keep server state in React Query.
- Keep form state in Formik.
- Validate forms with Yup schemas matching backend constraints.
- Use route guards for auth and roles.
- Centralize Axios token injection and 401 handling.
- Avoid duplicated API response types.
- Show loading, empty, error, and success states.
- Keep UI responsive for mobile and desktop.

## Testing Gates

- Backend service tests for auth, property ownership, approval workflow, and admin actions.
- Controller tests for validation, auth rejection, role rejection, and success cases.
- Frontend `npm run build` must pass before handoff.
- Backend `mvn test` must pass before handoff.

## Anti-Hallucination Rules

- Inspect files before editing.
- Verify dependency names and versions from current project files before using them.
- Do not claim a command passed unless it was run in this workspace.
- When adding an endpoint, update `docs/API_CONTRACT.md`.
- When making a design or architecture decision, update `.agents/CONTEXT.md`.
- Prefer small, reviewable changes over broad rewrites.

