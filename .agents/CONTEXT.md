# RealNest Agent Context

This is the living source of truth for Antigravity agents. Keep it short, factual, and current.

## Current Snapshot

- Date created: 2026-06-25.
- Workspace: `E:\Guvi Projects\RealNest`.
- Root is not currently a git repository.
- Existing folders:
  - `server`: Spring Boot project (100% complete, compilable, all 22 JUnit/MockMvc tests passing).
  - `client`: Vite React TypeScript project (100% complete, compiling cleanly under TypeScript for production).

## Confirmed Stack

- Backend:
  - Java 21, Spring Boot 4.0.6.
  - JWT authentication with 15-minute access token + 7-day opaque refresh token + Redis token denylist.
  - PostgreSQL DB with Flyway migrations + H2 testing DB.
  - Cloudinary for property image uploads.
- Frontend:
  - React 19 + TanStack Router + React Query v5 + Tailwind CSS v4 + Formik & Yup.

## Architecture Decisions

- Full React frontend implementation with TanStack Router + React Query.
- Custom JWT with Access Token (Base64 JWT) + Refresh Token (Redis Opaque Token) + Denylist.
- Client API integrations with custom Axios client handling refresh token rotation.
- Admin dashboard for listings approval/rejection and user role moderation.
- Flyway migration with Spring Boot `DataInitializer` for secure admin seeding on startup.

## Documentation Added

- `.agents/README.md`
- `.agents/automation.yaml`
- `README.md`
- `BUILD_GUIDE.md` (Detailed building process documentation)
- `docs/PROJECT_BRIEF.md`
- `docs/ARCHITECTURE.md`
- `docs/EXECUTION_PLAN.md`
- `docs/API_CONTRACT.md`
- `docs/QUALITY_CHECKLIST.md`
- `admin_creation_guide.md`
- `.agents/AGENTS.md`
- `.agents/CONTEXT.md`
- `.agents/hooks/HOOKS.md`
- `.agents/hooks/hooks.yaml`
- `.agents/skills/SKILLS.md`
- `.agents/skills/skills.yaml`
- `.agents/subagents/SUBAGENTS.md`
- `.agents/subagents/subagents.yaml`
- `.agents/workflow/WORKFLOW.md`
- `.agents/workflow/workflow.yaml`
- `server/.env.example`
- `client/.env.example`

## Change Log

### 2026-06-25

- Completed backend source code and migrations for User, Security, Property, and Cloudinary Upload domains.
- Completed backend unit and integration test suite (22 tests passing successfully).
- Installed and configured frontend packages (TanStack Router, React Query, Axios, Formik, Yup, Tailwind v4).
- Implemented frontend API layer, Auth provider, Route guards, UI components, and Feature pages.
- Resolved TypeScript and Tailwind compilation warnings/errors in the frontend.
- Created `BUILD_GUIDE.md` detailing the entire project architecture and development process.
- Removed compose.yaml and disabled Spring Boot auto-docker-compose lifecycle manager (docker compose not required).
- Configured direct Neon DB and Upstash Redis connections, replaced the custom `spring-dotenv` dependency with Spring Boot's native `spring.config.import` for loading `.env` files, fixed the PostgreSQL JDBC URL syntax to use query parameters for user/password credentials, and recompiled the application resources.
- Installed `io.github.cdimascio:dotenv-java:3.0.0` dependency and added the `Dotenv` class import to `ServerApplication.java` to support manual dotenv bootstrapping.
- Removed literal enclosing double quotes from configuration values in `.env` files to prevent `URISyntaxException` during Redis initialization.
- Replaced `flyway-core` dependency with `spring-boot-starter-flyway` to properly register the autoconfiguration hooks, enabling database migration execution on application boot.
- Configured `JwtService.java` to fallback to UTF-8 byte decoding when the secret cannot be parsed as Base64, and dynamically apply SHA-256 hashing to key byte arrays shorter than 32 bytes (256 bits) to prevent `WeakKeyException` when short environment variables are resolved.
- Configured `axiosClient.ts` to automatically unwrap the `ApiResponse` success envelope (`response.data.data`) from the backend, fixing sign-in, sign-up, and token refresh logic across the entire React application.
- Restrained admin access to customer/seller dashboard routes (`/dashboard/**`), redirecting ADMIN users to `/admin` and hiding the corresponding links from the header navigation bar in both desktop and mobile modes.
- Implemented backend API caching using Spring Cache + Redis, serializing PageResponse and Property response DTOs, and utilizing simple in-memory cache for JUnit test isolation.
- Migrated client-side JWT token storage from localStorage to persistent cookies with access/refresh expiration.
- Connected navbar Sale/Rent filters to URL query parameter routing (TanStack Router validateSearch) and synchronized listings and search forms.
- Redesigned listing cards and detail page layouts to match the premium, borderless, and 2-column sticky Airbnb design.

### 2026-06-26

- Implemented database migrations `V6__expand_property_attributes.sql` and `V7__create_reservations_tables.sql` for expanded properties (carpet area, amenities, etc.) and reservation/cart holding records.
- Extended role capabilities with the `SELLER` role on backend registration (`Role.java`, `AuthService.java`) and frontend registration dropdown (`RegisterPage.tsx`).
- Created holding-reservation flows on the backend (Entities, Repositories, Services, Controllers for `CartItem`, `BookingOrder`, `Reservation`) and frontend (Shopping Bag Cart, Cart API/Page with dynamic holding date editor, and reservation approval section for Sellers).
- Configured a 5-image minimum validation check on seller listings approval in the backend, warnings in the frontend, and added a seller option to auto-generate 5 Unsplash dummy images.
- Implemented `DatabaseSeeder.java` to populate admin, customer, seller, 4 rich properties, and active holding reservations/orders on startup.
- Fixed TanStack Router typesafe param link mapping in `CustomerDashboardPage.tsx` and verified successful compilation of both the React client (`npm run build` with zero errors) and Java server (`mvnw test` with 22/22 tests passing).

## Automation Entry Points

- Main manifest: `.agents/automation.yaml`
- Subagents: `.agents/subagents/subagents.yaml`
- Skills: `.agents/skills/skills.yaml`
- Workflow: `.agents/workflow/workflow.yaml`
- Hooks: `.agents/hooks/hooks.yaml`
- Scripts: `.agents/scripts/*.ps1`

## Change Log (continued)

### 2026-06-27 — Stitch UI Full Redesign

- **Navbar** (`client/src/components/layout/Navbar.tsx`): Completely rewritten to match Stitch dark-header design:
  - Dark `#111827` background, `EstateFlow | RealNest` branding with Building2 icon.
  - Pill switcher in center (All / For Sale / For Rent) with active color states (blue for SALE, purple for RENT).
  - Cart icon with badge counter (customers only).
  - User dropdown: avatar, role-aware dashboard links, sign-out.
  - Sign In / Sign Up buttons for unauthenticated users.
  - Mobile hamburger with category pill tray.
  - Uses `useSearch({ strict: false })` to read active route type filter safely from any route.

- **PropertyCard** (`client/src/features/properties/PropertyCard.tsx`): Redesigned to match Stitch card design:
  - Price-first layout at top of card body.
  - Hover overlay with **Reserve Holding** button (fires `onReserve` callback) + semi-transparent **View** link.
  - Verified star badge (amber fill) in top-right corner.
  - FOR SALE/FOR RENT pill badge (blue/purple) in top-left.
  - Slim specs row (Beds · Baths · Area) separated by pipes.
  - `/mo` suffix for rent properties only.

- **PublicListingsPage** (`client/src/features/properties/PublicListingsPage.tsx`): Complete redesign:
  - **Hero section**: Gradient dark background with decorative blobs, live platform stats (total listings count, cities, agents), hero search bar, and quick category shortcut pills.
  - **Sticky filter bar**: Three smart dropdown filters — Price Range (with sale/rent preset ranges), Location (inline text input), and Advanced Filters dialog (keyword + custom price range). Active filter chips shown above the grid with a "Clear All" button.
  - **Property grid**: 3-column (desktop) / 2-column (tablet) / 1-column (mobile) responsive grid with skeleton loaders.
  - **ReserveDialog**: Full-screen modal that collects start/end dates before adding to cart. Explains the ~2% holding deposit concept. Fully typed against `AddToCartData`.
  - **Booking Center Sidebar** (desktop-only, sticky): 
    - Booking Cart card with holding-fee total calculation (2% of price) and Checkout CTA.
    - Active Holdings card with status badges (APPROVED/PENDING/REJECTED).
    - Verified Platform trust badge.
    - "List Your Property" CTA card for sellers/guests.
  - **Toast notifications**: Replaced `sonner` (not installed) with lightweight local `src/lib/toast.ts` utility that injects a styled floating container into the DOM with CSS animations.
  - Build verified: `tsc --noEmit` → 0 errors; `vite build` → 405 modules, 0 errors.

### 2026-06-28 — Modular Component Architecture, UI & Filter Enhancements, and Automated QA

- **Enterprise Self-Contained Feature Module Refactoring (Option B)**:
  - Refactored frontend folder structure to follow modern tech enterprise standards (Option B: Self-Contained Feature Modules with Flat Subcomponents).
  - Flattened deeply nested component directories (`public/`, `detail/`, `seller/`, `customer/`) into clean, 1-level `components/` directories under each feature domain.
  - Co-located all feature API endpoints, authentication providers, route guards, and token storage directly inside their respective feature domains (`features/auth`, `features/properties`, `features/admin`, `features/dashboard`).
  - Moved shared global HTTP configuration to `lib/axiosClient.ts` and removed outdated global layer folders (`src/api/` and `src/auth/`).
- **Gitignore & Repository Audit**:
  - Audited and updated root `.gitignore` to ensure essential documentation directories (`docs/` and `.agents/`) are properly tracked in version control.
  - Verified comprehensive ignore patterns for secret environment files (`.env`), Node dependencies (`node_modules/`), build outputs (`dist/`, `target/`), and IDE configurations.
- **Backend & Frontend Full Production Build Verification**: 
  - **Client (`npm run build`)**: 428 modules transformed cleanly with **0 compilation errors**.
  - **Server (`mvnw.cmd package`)**: **30/30 unit tests passed cleanly (`BUILD SUCCESS`)** and executable Spring Boot JAR generated (`target/server-0.0.1-SNAPSHOT.jar`).

## Open Questions

- None. All implementation questions have been resolved and verified.

## Next Recommended Task

- Run the dev server (`npm run dev` in `client/`) and back-end server (`mvnw spring-boot:run` in `server/`) and do a full manual E2E flow: register customer, browse listings, hover card and click Reserve Holding, complete booking cart checkout.

## Lessons Learned & Agent Guidelines (DO NOT REPEAT MISTAKES)

1. **Authentication State & Navigation**:
   - **Never rely on stale React state right after async mutations.** When calling `await login(values)`, do NOT read `user?.role` from React context immediately on the next line because React state has not updated yet. Always return the updated `User` payload directly from `login()` and use `loggedInUser.role` for immediate role-based navigation redirects.
   - **Seller Approval Workflow Gate**: Pending seller accounts (`PENDING_SELLER` or status `PENDING`) MUST be blocked from accessing protected dashboards. Ensure `RequireAuth` routes pending sellers to `/login?pending=true` or displays the amber approval status page.

2. **Form Presets, Types & Data Integrity**:
   - **Double-check preset min/max ranges**: Never set `min` and `max` to the same value in price filter presets (e.g., `min: 100000, max: 100000`), as this creates an impossible range returning zero search results.
   - **Never hardcode fake fallbacks for null data**: When displaying property specifications (like beds or baths), do NOT use fake fallbacks (`bedrooms ?? 3`). Always display `— Beds` or check if the value is non-null (`bedrooms != null ? ...`).

3. **UI / UX Consistency & Component Design**:
   - **Avoid conflicting CSS & inline JS handlers**: Never mix inline JS mouse event handlers (`onMouseEnter`, `onMouseLeave`) with CSS transition/transform classes on the same element, as inline styles override CSS classes and break hover animations. Use clean Tailwind utility classes (`group-hover:scale-110`) instead.
   - **Prevent CSS Overflow Clipping in Sticky Bars**: When creating sticky filter bars with absolute popover dropdowns (`FilterDropdown`), avoid placing `overflow-x-auto` or `overflow-hidden` directly on the container parent. Use responsive flex wrapping (`flex-wrap`) and `overflow-visible` so dropdown popovers are never clipped vertically.
   - **Native Dialogs vs. Styled Toasts**: Do NOT use native browser `alert()` in standard user interaction paths. Use the project's toast notification system (`import { toast } from '../../lib/toast'`) for user feedback, and keep `window.confirm` strictly for destructive actions like deleting or rejecting properties.
   - **Correct Module Imports**: Always check project `package.json` and existing modules before importing external packages (e.g., use `../../lib/toast` instead of assuming `sonner` is installed).

### 2026-07-18 — MVP Stabilization & Performance Optimization

- **Database Performance (N+1 Fixes)**: Overrode `PropertyRepository.findAll` and `findByOwner` with `@EntityGraph(attributePaths = {"images", "owner"})` to eager-load relationships, preventing N+1 queries during listing fetches. Updated `PropertySpecification` with `query.distinct(true)` to handle Cartesian product duplicate rows from join fetches.
- **Cache Optimization**: Completely removed the volatile `@Cacheable("approved_properties")` which suffered from unbounded pagination growth and brute-force eviction on every write. Removed `allEntries = true` blanket cache evictions from `PropertyService` and `UploadController`. Retained direct `@Cacheable("properties", key="#id")` for high-throughput single-listing fetches.
- **Admin Seeding Security**: Simplified `DataInitializer.java` to strictly create an admin only when the user row is entirely absent, eliminating brittle hardcoded string-matching constraints that broke on secondary deployments.
- **Frontend Fallbacks & Cleanups**: Created global `ErrorPage.tsx` and `NotFoundPage.tsx` boundaries wrapped inside `createRootRoute` to prevent blank white screens on client-side exceptions or dead URLs.
- **Frontend Payload Optimization**: Cleaned out dead `formik` and `yup` dependencies (14 redundant packages). Refactored `vite.config.ts` using `rolldownOptions.output.manualChunks` function grouping to slice the single monolithic 750KB application bundle into 6 parallel, cacheable vendor chunks (`vendor-react`, `vendor-tanstack`, `vendor-forms`, `vendor-ui`, `vendor-axios`).

### 2026-07-27 — Administration & Scripts

- **Custom Admin Script**: Created a standalone Node.js script (`server/scripts/create-admin.js`) to dynamically inject new `ADMIN` users directly into the database. Script utilizes `bcryptjs` and `uuid` to generate fully Spring Security compliant credentials, bypassing API endpoint restrictions.
- **Admin Guide**: Drafted `admin_creation_guide.md` with detailed instructions on executing the script against both local and production databases.

