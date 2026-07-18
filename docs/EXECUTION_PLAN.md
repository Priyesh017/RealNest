# Execution Plan

## Phase 0: Repo Hygiene — [COMPLETED ✅]
- Root `.gitignore` configured for Java, Node, IDE, env files, build outputs.
- `.env.example` created for server and client.
- `/server` and `/client` organized cleanly.

## Phase 1: Backend Foundation — [COMPLETED ✅]
- Java 21, Spring Boot 4.0.6, Spring Security, JWT, Redis, Flyway, Cloudinary dependencies configured.
- Global exception handling (`GlobalExceptionHandler`) and standard response wrappers (`ApiResponse`, `PageResponse`, `ErrorResponse`).
- OpenAPI / Swagger UI enabled (`/swagger-ui.html`).

## Phase 2: Auth And Users — [COMPLETED ✅]
- User entity, repositories, DTOs, and services implemented.
- JWT authentication with 15-minute access token + 7-day refresh token + Redis denylist.
- Admin auto-seeding on startup (`DataInitializer`).

## Phase 3: Property Domain — [COMPLETED ✅]
- Property and image entities implemented with expanded attributes.
- Seller CRUD with ownership validation and `PENDING` status workflow.
- Public search specification engine for approved listings.
- Admin moderation endpoints.

## Phase 4: Uploads — [COMPLETED ✅]
- Cloudinary multi-image upload integration with 5-image validation and auto-generation option.

## Phase 5: Frontend Foundation — [COMPLETED ✅]
- React 19, Vite, TypeScript, TanStack Router, React Query v5, Axios, Formik/Yup, Tailwind v4.
- Route guards (`RequireAuth`, `RequireAdmin`) and persistent auth hydration.

## Phase 6: Customer & Seller UI — [COMPLETED ✅]
- Stitch dark-themed UI redesign with responsive components.
- Seller approval status gate (`PENDING_SELLER` role).
- Holding deposit online reservation system (~2% deposit) with shopping cart and seller approval table.

## Phase 7: Admin UI — [COMPLETED ✅]
- Admin Control Center with system metrics cards.
- Pending seller registration approval desk.
- Property listing moderation queue with approve/reject actions.

## Phase 8: Quality, Refactoring & QA — [COMPLETED ✅]
- **Enterprise Flat Feature Architecture (Option B)**: Re-structured client code into self-contained feature modules (`features/auth`, `features/properties`, `features/dashboard`, `features/admin`) with flat `components/` folders for maximum developer clarity.
- **Enterprise Modular Component Refactoring**: Monolithic views decomposed into domain-driven sub-components (`HeroBanner`, `StickyFilterBar`, `NestedLocationSelector`, `SellerListingsTable`, `AdminPendingSellersBox`, etc.).
- **Automated QA Review**: Comprehensive static and runtime code review of all 15 UI feature modules.
- **Bug Fixes Verified**: Resolved login redirect race condition, fixed rent price filter preset ranges, replaced native alert dialogs with custom toast notifications, and added rejection confirmation guards.
- **Full Production Build Verification**: 30/30 backend JUnit/MockMvc tests passing cleanly (`BUILD SUCCESS`); frontend production build (`npm run build`) passing with 428 modules and 0 compilation errors.

## Phase 9: MVP Stabilization & Optimization — [COMPLETED ✅]
- **N+1 Query Elimination**: Eliminated massive N+1 redundant database queries on listing pages by overriding `findAll` and `findByOwner` with `@EntityGraph` mappings and `distinct` filtering.
- **Cache Integrity**: Stripped out volatile, high-invalidation-rate pagination caching while retaining focused singleton lookups, preventing memory thrashing.
- **Frontend Fallbacks**: Designed and wired global React Error Boundaries and 404 pages directly into the TanStack router to gracefully catch all edge cases.
- **Bundle Optimization**: Stripped dead legacy form libraries and implemented explicit chunk splitting in `vite.config.ts`, fracturing the 750KB app monolith into 6 parallel, highly cacheable vendor chunks.
