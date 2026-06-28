# RealNest — Complete Build Guide
### *How This Project Was Designed, Built, and Why Every Decision Was Made*

> This document is written for a junior developer or learner who wants to understand the thought process behind building a production-grade full-stack application.
> It covers **what** was built, **why** it was designed that way, and **how** it works under the hood.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack Decisions](#2-technology-stack-decisions)
3. [Phase 0 — Repository Setup](#3-phase-0--repository-setup)
4. [Phase 1 — Backend Foundation](#4-phase-1--backend-foundation)
5. [Phase 2 — Authentication & Security Architecture](#5-phase-2--authentication--security-architecture)
6. [Phase 3 — Property Domain](#6-phase-3--property-domain)
7. [Phase 4 — Image Uploads with Cloudinary](#7-phase-4--image-uploads-with-cloudinary)
8. [Phase 5 — Backend Testing](#8-phase-5--backend-testing)
9. [Phase 6 — Frontend Foundation](#9-phase-6--frontend-foundation)
10. [Phase 7 — Design System & UI Components](#10-phase-7--design-system--ui-components)
11. [Phase 8 — Feature Pages](#11-phase-8--feature-pages)
12. [Phase 9 — Admin Panel](#12-phase-9--admin-panel)
13. [Data Flow Diagrams](#13-data-flow-diagrams)
14. [Security Architecture](#14-security-architecture)
15. [Database Schema](#15-database-schema)
16. [How to Run Locally](#16-how-to-run-locally)
17. [Deployment Guide](#17-deployment-guide)

---

## 1. Project Overview

**RealNest** is a Real Estate Listing Platform where:
- **Customers** can register, create property listings, upload photos, and browse available properties.
- **Admins** review and approve/reject listings before they go public.
- **Public visitors** can search and filter approved listings without logging in.

### Why This Order of Building?

The project was built in a deliberate sequence:

```
1. Backend Foundation (database + config)
      ↓
2. Authentication (security must come before any protected feature)
      ↓
3. Core Domain (properties — the main business logic)
      ↓
4. File Uploads (depends on property domain)
      ↓
5. Tests (written after implementation for speed, but test-aware from start)
      ↓
6. Frontend Foundation (API layer before UI)
      ↓
7. UI Components (reusable pieces before full pages)
      ↓
8. Feature Pages (consumer of all the above)
```

**Why backend first?** The API contract is the bridge between frontend and backend. You cannot build a frontend until you know what endpoints exist and what data they return. The API contract in `docs/API_CONTRACT.md` served as the shared specification.

---

## 2. Technology Stack Decisions

### Backend

| Technology | Version | Why Chosen |
|-----------|---------|-----------|
| Java | 21 | LTS release with virtual threads, records, pattern matching |
| Spring Boot | 4.0.6 | Latest generation, Jakarta EE 11, built-in observability |
| Spring Security | 7.x | Declarative, battle-tested authentication framework |
| PostgreSQL | 17 | Reliable relational DB with UUID, JSONB, full text search |
| Redis | 7 | In-memory store; perfect for ephemeral token data |
| Flyway | latest | Schema migrations — keeps DB changes versioned in code |
| jjwt | 0.12.6 | Mature Java JWT library with clean 0.12 API |
| Cloudinary | 1.39.0 | Image hosting CDN — handles resizing, optimization |
| Lombok | latest | Reduces boilerplate (getters, setters, builders) |
| SpringDoc | 3.0.2 | Auto-generates Swagger UI from code |

### Frontend

| Technology | Version | Why Chosen |
|-----------|---------|-----------|
| React | 19 | UI library with concurrent features and hooks |
| TypeScript | 6.x | Type safety catches bugs at compile time |
| Vite | 8 | Extremely fast dev server, Tailwind v4 native |
| TanStack Router | v1 | Type-safe routing, no runtime type casting |
| TanStack Query | v5 | Server state: caching, loading, error, stale handling |
| Axios | latest | HTTP client with powerful request/response interceptors |
| Tailwind CSS | v4 | Utility CSS, zero-config with Vite 8 plugin |
| Formik + Yup | v2 + v1 | Form state management + declarative validation schemas |
| Lucide React | latest | Consistent SVG icon library |

---

## 3. Phase 0 — Repository Setup

### What Was Done

Before writing a single line of feature code, infrastructure was established:

1. **pom.xml** — All Maven dependencies declared up front (including `spring-dotenv` for loading environment files)
2. **application.yaml** — Full application configuration via environment variables
3. **Flyway migrations** — Database schema as versioned SQL files

### Cloud Databases instead of Local Containers

Rather than running local Docker database and caching containers (which can fail if Docker Desktop is not running or slow), the project is configured to work directly with **cloud-native services**:
- **Neon DB** (PostgreSQL)
- **Upstash Redis** (Redis)

This eliminates the need for `compose.yaml` and avoids local port conflicts. The local Docker Compose auto-lifecycle manager has been disabled in [application.yaml](file:///E:/Guvi%20Projects/RealNest/server/src/main/resources/application.yaml) (`spring.docker.compose.enabled=false`).

### Why Flyway for Database Migrations?

**The problem without Flyway:** If you let Hibernate auto-create tables (`ddl-auto: create`), you lose all data on restart. In a team, adding a column won't automatically apply to other developers' databases.

**Flyway solution:** Every schema change is a numbered SQL file:
```
V1__create_users_table.sql      ← always runs first
V2__seed_admin_user.sql         ← runs second, only if V1 succeeded
V3__create_properties_table.sql
V4__create_property_images_table.sql
V5__add_indexes.sql
```
Flyway runs files in order and remembers which have run. Schema is versioned exactly like code.

### The `${VAR:default}` Configuration Pattern

```yaml
# application.yaml
spring:
  datasource:
    url: ${DATABASE_URL:jdbc:postgresql://localhost:5432/realnest}
    username: ${DATABASE_USERNAME:realnest}
```

Spring reads the environment variable. If absent, uses the default after the colon. This means:
- **Local dev**: Defaults connect to Docker containers automatically
- **Production**: Real environment variables set by the hosting provider

---

## 4. Phase 1 — Backend Foundation

### Package Structure — Why This Layout?

```
in.guvi.server/
├── common/           ← shared utilities (everyone uses these)
│   └── exception/    ← all custom exceptions in ONE place
├── config/           ← Spring configuration beans
├── auth/             ← ALL auth-related code
│   ├── domain/       ← User entity, Role enum
│   ├── repository/   ← UserRepository
│   ├── service/      ← JwtService, AuthService, etc.
│   ├── filter/       ← JwtAuthenticationFilter
│   ├── controller/   ← AuthController
│   └── dto/          ← RegisterRequest, AuthResponse, etc.
├── user/             ← user profile management
├── property/         ← the core business domain
├── upload/           ← file upload handling
└── ServerApplication.java
```

This is a **vertical slice** architecture. All layers for a feature live in the same package:
- Easy to find: debugging a property bug? Look in `property/`
- Easy to grow: new feature = new package, no shotgun changes across layers

### The DTO Pattern — Why Never Expose Entities Directly?

```java
// BAD — Entity exposed directly to API
@GetMapping("/user")
public User getUser() {
    return userRepository.findById(id);
    // This would expose passwordHash, internal IDs, etc.!
}

// GOOD — DTO filters the data
@GetMapping("/user")
public UserResponse getUser() {
    User user = userRepository.findById(id);
    // Only the fields we choose to expose:
    return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole());
}
```

DTOs give you:
- Control over exactly what data leaves the API
- Protection of sensitive fields (passwordHash never leaks)
- Ability to change internal model without breaking API clients
- Explicit, documented API contract

### GlobalExceptionHandler — Centralized Error Responses

Without this, every controller needs try-catch. Instead, one class handles all errors:

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(
            MethodArgumentNotValidException ex, HttpServletRequest req) {

        Map<String, String> fieldErrors = new HashMap<>();
        ex.getBindingResult().getFieldErrors()
          .forEach(err -> fieldErrors.put(err.getField(), err.getDefaultMessage()));

        return ResponseEntity.badRequest().body(ErrorResponse.builder()
            .status(400).error("Validation Failed")
            .path(req.getRequestURI())
            .fieldErrors(fieldErrors)
            .build());
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(
            ResourceNotFoundException ex, HttpServletRequest req) {
        return ResponseEntity.status(404).body(ErrorResponse.builder()
            .status(404).error("Not Found").message(ex.getMessage())
            .path(req.getRequestURI()).build());
    }
}
```

Every endpoint now returns consistent error shapes. Frontend can rely on this.

---

## 5. Phase 2 — Authentication & Security Architecture

### Why This Is Built Second (Before Properties)

Authentication is the foundation of every protected operation. The property service needs to know "who is this user?" — meaning auth must exist first.

### The Three-Token Concept

```
ACCESS TOKEN (JWT)
├── Short-lived: 15 minutes
├── Contains: userId, email, role, JTI (unique ID)
├── Stateless: verified by signature alone (no DB lookup)
├── Stored: client localStorage
└── Checked: on every authenticated request

REFRESH TOKEN (Opaque UUID)
├── Long-lived: 7 days
├── Contains: nothing (it is just a random UUID)
├── Stateful: stored in Redis with userId as value
├── Stored: client localStorage
└── Used: to get a new access token when it expires

TOKEN DENYLIST (Redis)
├── When: user logs out, access token JTI stored with remaining TTL
├── Checked: in JwtAuthenticationFilter before allowing any request
└── Auto-expires: Redis TTL matches remaining token lifetime
```

**Why short access tokens (15 min)?**
JWTs are stateless — you cannot revoke them. If stolen, the attacker has access until expiry. 15 minutes limits exposure.

**Why opaque refresh tokens stored in Redis?**
They can be instantly revoked by deleting the Redis key. JWT refresh tokens would need a denylist anyway, so opaque tokens in Redis are simpler and equally secure.

**Why token rotation on refresh?**
Every refresh deletes the old token and creates a new one. If an attacker steals and uses a refresh token, the legitimate user's next refresh attempt fails because the token no longer exists — detecting the breach.

### Complete Token Flow

```
━━━━ LOGIN ━━━━
Browser → POST /api/auth/login
Server  → validate credentials
Server  → generate JWT (15min) with JTI
Server  → generate opaque UUID, store in Redis: rt:{token} = userId (7 day TTL)
Server  → return { accessToken, refreshToken, user }
Browser → store both tokens in localStorage

━━━━ AUTHENTICATED REQUEST ━━━━
Browser → GET /api/properties with Authorization: Bearer {accessToken}
Filter  → parse JWT, extract JTI
Redis   → check bl:{jti} (denylist) — if found, reject 401
Filter  → load user by ID, set SecurityContext
Controller → execute, return response

━━━━ TOKEN EXPIRED (401 response) ━━━━
Axios interceptor catches 401
Axios → POST /api/auth/refresh with { refreshToken }
Server → lookup rt:{refreshToken} in Redis → get userId
Server → delete rt:{refreshToken} (rotation!)
Server → generate NEW access + refresh tokens
Server → store new refresh token in Redis
Server → return new tokens
Axios  → update localStorage, retry original request
User   → seamless experience, no re-login needed

━━━━ LOGOUT ━━━━
Browser → POST /api/auth/logout with Authorization header
Server  → extract JTI from access token
Server  → store bl:{jti} = "1" in Redis (TTL = remaining access token lifetime)
Server  → delete rt:{refreshToken} from Redis
Browser → clear localStorage
```

### Spring Security Configuration — Every Rule Explained

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity  // allows @PreAuthorize on service methods
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, JwtAuthenticationFilter jwtFilter) throws Exception {
        return http
            // Disable CSRF: not needed for stateless JWT APIs (CSRF targets session cookies)
            .csrf(AbstractHttpConfigurer::disable)

            // CORS: allow requests only from our frontend origin
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))

            // Stateless: no server sessions, no JSESSIONID cookies
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()                          // login/register: public
                .requestMatchers(HttpMethod.GET, "/api/properties", "/api/properties/**").permitAll() // browse: public
                .requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()     // API docs: public
                .requestMatchers("/api/admin/**").hasRole("ADMIN")                    // admin-only section
                .anyRequest().authenticated()                                          // everything else: requires login
            )

            // Our JWT filter runs BEFORE Spring's built-in auth filter
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
            .build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);  // 12 rounds: secure + fast enough
    }
}
```

### Admin Seeding Strategy

Flyway V2 inserts admin with placeholder password. On startup, `DataInitializer` replaces it:

```java
// Why not store real password in SQL? SQL files are often committed to git.
// Flyway can't call Java code (BCrypt). Solution: placeholder + runtime fix.

@Component
public class DataInitializer implements ApplicationRunner {
    @Value("${app.admin.email}") private String adminEmail;
    @Value("${app.admin.password}") private String adminPassword;

    @Override
    public void run(ApplicationArguments args) {
        userRepository.findByEmailIgnoreCase(adminEmail).ifPresent(admin -> {
            if ("PLACEHOLDER_REPLACED_AT_STARTUP".equals(admin.getPasswordHash())) {
                admin.setPasswordHash(passwordEncoder.encode(adminPassword));
                userRepository.save(admin);
                log.info("Admin user '{}' password initialized from environment", adminEmail);
            }
        });
    }
}
```

---

## 6. Phase 3 — Property Domain

### The Listing Approval Workflow

```
Customer submits listing  →  Status: PENDING
                                     │
                            Admin reviews listing
                            ┌────────┴────────┐
                         APPROVE           REJECT
                            │                 │
                      Status: APPROVED   Status: REJECTED
                            │                 │
                   Visible in          Only visible in
                   public search       owner's dashboard
                   
If owner edits APPROVED listing → resets to PENDING (needs re-review)
```

This prevents fraudulent listings from appearing without review.

### Ownership Verification — Service Layer, Not Controller

```java
// PropertyService.java
public PropertyResponse updateProperty(UUID propertyId, PropertyRequest request, UUID requesterId) {
    Property property = propertyRepository.findById(propertyId)
        .orElseThrow(() -> new ResourceNotFoundException("Property", propertyId));

    // SECURITY: ownership check in SERVICE, not controller
    // Controllers can be called from other places; services are the authority
    if (!property.getOwner().getId().equals(requesterId)) {
        throw new ForbiddenException("You can only edit your own listings");
    }

    // Business rule: editing an approved listing triggers re-review
    property.setTitle(request.title());
    property.setPrice(request.price());
    property.setStatus(PropertyStatus.PENDING); // reset!

    return toResponse(propertyRepository.save(property));
}
```

### Dynamic Search with JPA Specifications

The search endpoint supports optional filters. Without Specifications, you'd need a query method for every filter combination (2^n possibilities). Specifications compose dynamically:

```java
public class PropertySpecification {
    public static Specification<Property> buildSearchSpec(PropertySearchParams params) {
        return Specification
            .where(hasStatus(PropertyStatus.APPROVED)) // always filter approved only!
            .and(params.type() != null     ? hasType(params.type())                                 : null)
            .and(params.location() != null ? hasLocation(params.location())                         : null)
            .and(params.minPrice() != null || params.maxPrice() != null
                                           ? hasPriceBetween(params.minPrice(), params.maxPrice())  : null)
            .and(params.keyword() != null  ? hasKeyword(params.keyword())                           : null);
    }

    private static Specification<Property> hasKeyword(String keyword) {
        return (root, query, cb) -> {
            String pattern = "%" + keyword.toLowerCase() + "%";
            return cb.or(
                cb.like(cb.lower(root.get("title")), pattern),
                cb.like(cb.lower(root.get("description")), pattern)
            );
        };
    }
}
```

---

## 7. Phase 4 — Image Uploads with Cloudinary

### Why Cloudinary Instead of Local Storage?

| Storage Method | Problem |
|----------------|---------|
| Server disk | Files lost on restart/redeploy; can't scale horizontally |
| Database BLOB | Extremely poor performance; DBs not optimized for binary |
| Cloudinary | CDN delivery, auto-optimization, resize-on-demand, globally available |

### Upload Flow

```
1. User selects image in browser
2. Frontend sends multipart POST /api/properties/{id}/images
3. CloudinaryService validates: must be image/*, max 10MB
4. Upload to Cloudinary with folder=realnest/properties/{propertyId}
5. Cloudinary returns { secure_url, public_id }
6. Save PropertyImage entity: { propertyId, url, publicId, sortOrder }
7. Return { imageId, url } to frontend
8. Frontend displays image via Cloudinary CDN URL

Delete:
1. Find PropertyImage by imageId, verify property ownership
2. cloudinary.uploader().destroy(publicId, ...) — removes from CDN
3. Delete PropertyImage from database
```

The `publicId` is stored specifically because Cloudinary's delete API requires it. Without storing it, you couldn't clean up from Cloudinary on delete.

---

## 8. Phase 5 — Backend Testing

### Testing Pyramid

```
          ┌─────┐
          │ E2E │  ← few, slow, tests whole system
         ┌┴─────┴┐
         │  API  │  ← MockMvc controller tests
        ┌┴───────┴┐
        │  Unit   │  ← Mockito service tests (most, fastest)
        └─────────┘
```

**Unit Tests** test business logic in isolation:
```java
@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock UserRepository userRepository;
    @Mock PasswordEncoder passwordEncoder;
    @InjectMocks AuthService authService;

    @Test
    void register_emailAlreadyExists_throwsBusinessException() {
        when(userRepository.existsByEmailIgnoreCase("test@test.com")).thenReturn(true);

        assertThrows(BusinessException.class, () ->
            authService.register(new RegisterRequest("Test", "test@test.com", "Pass123!")));

        verify(userRepository, never()).save(any()); // confirm no save happened
    }
}
```

**Controller Tests** test HTTP layer (status codes, request/response format, security):
```java
@WebMvcTest(PropertyController.class)
class PropertyControllerTest {
    @Autowired MockMvc mockMvc;
    @MockitoBean PropertyService propertyService;

    @Test
    void createProperty_withoutAuth_returns401() throws Exception {
        mockMvc.perform(post("/api/properties")
            .contentType(APPLICATION_JSON)
            .content("{\"title\":\"Test\",\"price\":1000000,\"type\":\"SALE\",\"location\":\"Chennai\"}"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void createProperty_missingTitle_returns400WithFieldError() throws Exception {
        mockMvc.perform(post("/api/properties")
            .contentType(APPLICATION_JSON)
            .content("{\"price\":1000000,\"type\":\"SALE\",\"location\":\"Chennai\"}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fieldErrors.title").exists());
    }
}
```

---

## 9. Phase 6 — Frontend Foundation

### Build Order Rationale

```
lib/types.ts         ← FIRST: define ALL data shapes
lib/formatters.ts    ← Utility functions
lib/validation/      ← Yup schemas (mirror backend validation)
auth/tokenStorage.ts ← Token R/W abstraction
api/axiosClient.ts   ← HTTP client with interceptors
api/*.ts             ← Typed API functions per domain
auth/AuthProvider.tsx ← React context wrapping auth state
auth/RequireAuth.tsx  ← Route guard components
app/queryClient.ts   ← React Query configuration
app/router.tsx       ← Route definitions
main.tsx             ← Wire all providers together
```

Each layer depends on the one above. You cannot write API functions before types. You cannot write guards before auth context.

### TypeScript Types as API Contract

```typescript
// lib/types.ts
export type PropertyStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type PropertyType = 'SALE' | 'RENT';

// TypeScript enforces that you can ONLY use these exact values
// String typos like 'Approved' or 'sale' cause compile errors, not runtime bugs
```

### Axios Auto-Refresh Interceptor — The Key Pattern

```typescript
// api/axiosClient.ts
let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

apiClient.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Another request is already refreshing — wait for it
        return new Promise(resolve => {
          refreshSubscribers.push((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            resolve(apiClient(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = tokenStorage.getRefresh();
        const { data } = await apiClient.post('/api/auth/refresh', { refreshToken });

        tokenStorage.set(data.accessToken, data.refreshToken);
        // Notify all waiting requests
        refreshSubscribers.forEach(cb => cb(data.accessToken));
        refreshSubscribers = [];
        isRefreshing = false;

        // Retry the original request
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return apiClient(originalRequest);

      } catch {
        tokenStorage.clear();
        window.location.href = '/login';
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  }
);
```

**The `isRefreshing` flag** prevents a thundering herd problem: if 5 requests simultaneously get 401, only ONE refresh actually happens. The other 4 wait for it.

---

## 10. Phase 7 — Design System & UI Components

### Color Palette — Why These Specific Colors?

Real estate is a **trust-critical, premium industry**. Color psychology:

| Color | Hex | Psychological Effect | Usage |
|-------|-----|---------------------|-------|
| Deep Navy | #0A1628 | Authority, stability, trust | Navbar, hero |
| Royal Blue | #1B3FA0 | Professionalism, action | Primary buttons |
| Gold | #F5A623 | Luxury, value, highlight | Prices, accents |
| Emerald | #10B981 | Success, approval, go | APPROVED status |
| Rose | #EF4444 | Danger, warning, stop | REJECTED, delete |
| Ice Blue | #F0F4FF | Clean, spacious, modern | Page background |

### Typography — Why Serif + Sans-Serif Combination?

- **Playfair Display** (serif): Property titles and page headings. Serif typefaces have classical associations with luxury real estate brands. Think: luxury hotel brochures, premium property magazines.
- **Inter** (sans-serif): Body text, forms, tables, UI elements. Ultra-legible at all sizes. Modern and neutral.

### Component Design Principles

Every UI component follows these rules:
1. **Fully typed** — TypeScript props interface with JSDoc where helpful
2. **Controlled** — caller controls state, component only renders
3. **Accessible** — proper ARIA labels, keyboard navigation
4. **Loading-aware** — disabled + spinner during async operations
5. **Error-aware** — shows field errors inline

---

## 11. Phase 8 — Feature Pages

### Public Listings Page — The Main Product

Design decisions, in order of importance:

1. **Hero section**: Immediately communicates value proposition. Gradient navy background with large Playfair heading: "Find Your Perfect Home in India."
2. **Search bar in hero**: Most users want to search immediately. Don't make them scroll.
3. **Two-column layout**: Filters sidebar (left, 280px) + card grid (right, fills remaining). On mobile: filters collapse to a drawer.
4. **12 cards per page**: Enough variety, not overwhelming. Pagination below.
5. **Loading skeletons**: Show grey placeholder cards while data loads — much better than spinner blocking the entire page.

```typescript
// React Query makes loading/error/success states simple:
const { data, isLoading, error, isFetching } = useQuery({
  queryKey: ['properties', searchParams],  // refetches when searchParams changes
  queryFn: () => getProperties(searchParams),
  keepPreviousData: true,  // shows old data while fetching new (smooth pagination)
});
```

### Customer Dashboard — Listing Management

Key UX patterns:

```
┌─────────────────────────────────────────────────────┐
│  My Listings                    [+ Add New Listing] │
├────────────┬────────────┬────────────┬──────────────┤
│ 5 Total    │ 2 Pending  │ 2 Approved │ 1 Rejected   │
│            │            │            │              │
└────────────┴────────────┴────────────┴──────────────┘
┌─────────────────────────────────────────────────────┐
│ Title      │ Type │ Price    │ Status   │ Actions   │
│ Beach Villa│ SALE │ ₹1.25 Cr │ APPROVED │ Edit Del  │
│ City Flat  │ RENT │ ₹45,000  │ PENDING  │ Edit Del  │
└────────────┴──────┴──────────┴──────────┴──────────┘
```

After delete, React Query cache is invalidated — the table refreshes automatically:
```typescript
const deleteMutation = useMutation({
  mutationFn: deleteProperty,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['my-properties'] });
    queryClient.invalidateQueries({ queryKey: ['my-stats'] });
  },
});
```

---

## 12. Phase 9 — Admin Panel

### Admin Route Guards — Two Layers of Protection

```typescript
// Frontend guard (UX layer — prevents wrong page from rendering)
function RequireAdmin({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role !== 'ADMIN') return <Navigate to="/" />;  // customer gets bounced
  return children;
}
```

```java
// Backend guard (security layer — the actual enforcement)
.requestMatchers("/api/admin/**").hasRole("ADMIN")
// Even if someone bypasses the frontend, the API rejects the request
```

**Both layers are required.** Frontend guard = good UX. Backend guard = actual security.

### Admin Listings Page — Moderation Flow

```
┌──────────────────────────────────────────────────────────────────┐
│ Filter: [All ▼]  [Pending ▼]  [Approved]  [Rejected]            │
├──────────┬──────────┬──────┬───────────┬─────────┬──────────────┤
│ Title    │ Owner    │ Type │ Price     │ Status  │ Actions      │
│ Villa    │ Asha K.  │ SALE │ ₹78L      │ PENDING │ ✓ ✗ 🗑       │
│ Studio   │ Raj P.   │ RENT │ ₹25,000/m │ PENDING │ ✓ ✗ 🗑       │
│ Penthouse│ Priya M. │ SALE │ ₹2.5 Cr   │ APPROVED│ 🗑           │
└──────────┴──────────┴──────┴───────────┴─────────┴──────────────┘

✓ = PATCH /api/admin/properties/{id}/approve
✗ = PATCH /api/admin/properties/{id}/reject
🗑 = DELETE /api/admin/properties/{id}
```

---

## 13. Data Flow Diagrams

### Register Flow

```
Browser → POST /api/auth/register { name, email, password }
                ↓
        [GlobalExceptionHandler catches @Valid failures → 400]
                ↓
        AuthService.register()
                ↓
        userRepository.existsByEmail? → YES → throw BusinessException → 400
                ↓ NO
        BCrypt.encode(password)
                ↓
        userRepository.save(newUser) → PostgreSQL
                ↓
        JwtService.generateAccessToken(user) → JWT
                ↓
        RefreshTokenService.createRefreshToken(user) → Redis: rt:{uuid} = userId
                ↓
        return AuthResponse { accessToken, refreshToken, user }
                ↓
Browser ← 201 Created { accessToken, refreshToken, user }
                ↓
Browser stores tokens, redirects to /dashboard
```

### Property Search Flow

```
Browser → GET /api/properties?location=Chennai&type=SALE&minPrice=5000000
                ↓
        JwtAuthenticationFilter (no token? anonymous, still allowed for GET)
                ↓
        PropertyController.searchProperties(params, pageable)
                ↓
        PropertyService.getApprovedProperties(params, pageable)
                ↓
        PropertySpecification.buildSearchSpec(params)
          → Specification: status=APPROVED AND type=SALE AND location LIKE %Chennai% AND price >= 5000000
                ↓
        propertyRepository.findAll(spec, pageable) → PostgreSQL
          → SELECT * FROM properties WHERE status='APPROVED' AND type='SALE'
            AND LOWER(location) LIKE '%chennai%' AND price >= 5000000
            ORDER BY date_listed DESC LIMIT 12 OFFSET 0
                ↓
        Map Page<Property> → PageResponse<PropertySummaryResponse>
                ↓
Browser ← 200 { content: [...12 properties], totalElements: 47, page: 0, totalPages: 4 }
                ↓
React Query caches result for 30 seconds (staleTime)
                ↓
Browser renders PropertyCard grid
```

---

## 14. Security Architecture

### Defense in Depth

Security applied at 5 layers — a bug in one layer doesn't compromise the system:

```
Layer 1: Network — CORS
  └── rejectst requests from origins not in allowed list

Layer 2: Authentication — JwtAuthenticationFilter
  └── validates JWT signature, checks denylist, sets SecurityContext

Layer 3: Authorization — Spring Security URL rules
  └── /api/admin/** requires ADMIN role; enforced before reaching controller

Layer 4: Business Logic — Service layer ownership checks
  └── cannot edit/delete another user's property even if authenticated

Layer 5: Database — Constraints + Foreign Keys
  └── owner_id FK, UNIQUE email, NOT NULL constraints prevent bad data
```

### Security Guarantee Table

| Attack Scenario | Prevention Mechanism |
|----------------|---------------------|
| Customer sees another's PENDING listing | PropertyService requires status=APPROVED for public, owner check for dashboard |
| Customer calls admin endpoint | Spring Security role check rejects with 403 |
| Customer edits another's property | Ownership check in PropertyService throws ForbiddenException |
| User logs out but token still works | JTI added to Redis denylist; filter checks before every request |
| Stolen refresh token reused | Token rotation: old token deleted on use; reuse returns 401 |
| Password leaked via API | UserResponse DTO never includes passwordHash |
| SQL injection | JPA uses parameterized queries automatically |
| XSS via React | React escapes all JSX output by default |
| Secrets in git | .gitignore covers .env files; env vars used for all secrets |

---

## 15. Database Schema

```sql
-- Users: stores all system users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- UUID prevents enumeration attacks
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,            -- lowercase enforced in app layer
    password_hash VARCHAR(255) NOT NULL,           -- BCrypt hash, NEVER plain text
    role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER',  -- 'CUSTOMER' or 'ADMIN'
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), -- TIMESTAMPTZ = timezone-aware
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Properties: real estate listings
CREATE TABLE properties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    price NUMERIC(15,2) NOT NULL,  -- NUMERIC for exact decimal math (money)
    type VARCHAR(10) NOT NULL,     -- 'SALE' or 'RENT'
    status VARCHAR(10) NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'APPROVED', 'REJECTED'
    location VARCHAR(200) NOT NULL,
    contact_name VARCHAR(100),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(20),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE, -- FK with cascade
    date_listed DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Property images: one property has many images
CREATE TABLE property_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
    url VARCHAR(500) NOT NULL,        -- Cloudinary CDN URL (https://)
    public_id VARCHAR(255) NOT NULL,  -- Cloudinary public_id (needed for deletion)
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Performance indexes
CREATE INDEX idx_properties_status ON properties(status);
CREATE INDEX idx_properties_type ON properties(type);
CREATE INDEX idx_properties_owner ON properties(owner_id);
CREATE INDEX idx_properties_location ON properties(location);
CREATE INDEX idx_properties_price ON properties(price);
CREATE INDEX idx_properties_date_listed ON properties(date_listed DESC);
```

### Key Design Decisions in the Schema

**Why UUID PKs?** Sequential IDs (1, 2, 3...) let attackers enumerate records: `/api/properties/1`, `/api/properties/2`. UUIDs are unguessable.

**Why TIMESTAMPTZ?** Stores time WITH timezone (UTC internally). `TIMESTAMP` (no TZ) causes bugs when servers move regions or during daylight saving changes.

**Why NUMERIC(15,2) for price?** `FLOAT` has precision bugs: `0.1 + 0.2 = 0.30000000000000004`. Money requires exact decimal arithmetic. `NUMERIC` stores exactly 15 digits with 2 decimal places.

**Why ON DELETE CASCADE?** When a user is deleted, all their properties are automatically deleted. When a property is deleted, all its images are deleted. Prevents orphaned records.

---

## 16. How to Run Locally

### Prerequisites
- Docker Desktop (running)
- Java 21 (verify: `java --version`)
- Node.js 20+ (verify: `node --version`)
- Cloudinary account (free tier: cloudinary.com)

### Backend Setup

```powershell
# 1. Navigate to server directory
cd "e:\Guvi Projects\RealNest\server"

# 2. Start PostgreSQL + Redis via Docker
docker compose up -d

# 3. Create .env from example
Copy-Item .env.example .env

# 4. Edit .env — fill in Cloudinary credentials (required for uploads)
notepad .env

# 5. Start the Spring Boot application
# On Windows:
.\mvnw.cmd spring-boot:run
# On Linux/macOS:
./mvnw spring-boot:run

# Verify:
# - Backend: http://localhost:8080/swagger-ui.html (Swagger loads)
# - Admin created: logs show "Admin user initialized"
```

### Frontend Setup

```powershell
# 1. Navigate to client directory
cd "e:\Guvi Projects\RealNest\client"

# 2. Install dependencies (first time only)
npm install

# 3. Create .env.local
Copy-Item .env.example .env.local

# 4. Start development server
npm run dev

# Open: http://localhost:5173
```

### Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@realnest.in | Admin@123456 |
| Customer | Register via UI | Your choice |

Both admin credentials are configurable via environment variables `ADMIN_EMAIL` and `ADMIN_PASSWORD`.

### Verifying Everything Works

1. Open Swagger UI at http://localhost:8080/swagger-ui.html
2. Try `POST /api/auth/login` with admin credentials
3. Copy the `accessToken` from response
4. Click "Authorize" in Swagger, paste `Bearer {token}`
5. Try `GET /api/admin/users` — should return list with admin user

---

## 17. Deployment Guide

### Backend on Render

**Step 1**: Push code to GitHub (both `/server` and `/client` in same repo)

**Step 2**: Create Render account at render.com

**Step 3**: Create PostgreSQL database
- Dashboard → New → PostgreSQL
- Note the connection string

**Step 4**: Create Redis instance
- Dashboard → New → Redis
- Note the Redis URL

**Step 5**: Create Web Service
- Dashboard → New → Web Service
- Connect GitHub repository
- Settings:
  - **Root Directory**: `server`
  - **Build Command**: `./mvnw clean package -DskipTests`
  - **Start Command**: `java -jar target/server-0.0.1-SNAPSHOT.jar`
  - **Environment**: Java 21

**Step 6**: Add Environment Variables on Render:
```
SPRING_PROFILES_ACTIVE=prod
DATABASE_URL=<from Render PostgreSQL>
DATABASE_USERNAME=<from Render PostgreSQL>
DATABASE_PASSWORD=<from Render PostgreSQL>
REDIS_HOST=<from Render Redis>
REDIS_PORT=6379
JWT_SECRET=<generate: openssl rand -base64 64>
CLOUDINARY_CLOUD_NAME=<your Cloudinary>
CLOUDINARY_API_KEY=<your Cloudinary>
CLOUDINARY_API_SECRET=<your Cloudinary>
CORS_ALLOWED_ORIGINS=https://your-app.vercel.app
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=<strong password>
```

### Frontend on Vercel

**Step 1**: Create Vercel account at vercel.com

**Step 2**: Import GitHub repository
- New Project → Import Git Repository
- Set **Root Directory** to `client`
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

**Step 3**: Add Environment Variable:
```
VITE_API_URL=https://your-backend.onrender.com
```

**Step 4**: Deploy and test the full flow.

### Production Security Checklist

- [ ] `JWT_SECRET` is cryptographically random (minimum 256 bits / 32+ chars)
- [ ] Admin password changed from default `Admin@123456`
- [ ] `CORS_ALLOWED_ORIGINS` set to exact Vercel URL (not `*`)
- [ ] PostgreSQL and Redis accessible only within Render's private network
- [ ] HTTPS enforced (Render and Vercel handle this automatically)
- [ ] No `.env` files committed to git (verify with `git status`)
- [ ] Cloudinary upload preset restricted to server-side signing only
- [ ] `springdoc` Swagger UI disabled in production profile (optional: add `springdoc.api-docs.enabled=false` to `application-prod.yaml`)

---

*RealNest — Built with enterprise patterns, industry best practices, and thoughtful design — 2026*
