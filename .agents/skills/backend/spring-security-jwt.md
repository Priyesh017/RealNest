# Spring Security JWT Skill

Use for authentication, authorization, route protection, ownership rules, and role-based access.

## Required Reads

- `docs/ARCHITECTURE.md`
- `docs/API_CONTRACT.md`

## Workflow

1. Define `CUSTOMER` and `ADMIN` roles.
2. Hash passwords with BCrypt.
3. Generate JWT with user id, email, and role claims.
4. Add JWT authentication filter.
5. Configure public, customer, and admin route rules.
6. Enforce ownership in service methods.
7. Test unauthenticated, wrong-role, and correct-role cases.

## Never Do

- Return password hashes.
- Trust role values from the frontend.
- Put authorization checks only in React.

