# Architecture

## Technology Choices

### Backend

- **Language & Framework**: Java 21, Spring Boot 4.0.6.
- **API Architecture**: Spring Web MVC REST controllers with centralized exception handling and validation DTOs.
- **Security**: Spring Security with stateless JWT authentication (15-min access token + 7-day opaque refresh token) and Redis token denylist.
- **Persistence**: PostgreSQL database with Flyway schema migrations + H2 in-memory testing database.
- **Caching**: Redis caching for public property listings and user sessions.
- **Storage**: Cloudinary Java SDK for multi-image property uploads.
- **Documentation**: SpringDoc OpenAPI UI (`/swagger-ui.html`).

### Frontend

- **Core Framework**: React 19 with Vite and TypeScript.
- **Routing**: TanStack Router with type-safe search param validation and route guards.
- **Server State**: React Query v5 for caching and optimistic updates.
- **HTTP Client**: Axios with automatic token refresh queue interceptors.
- **Forms & Validation**: Formik, React Hook Form, Yup, Zod.
- **Styling**: Tailwind CSS v4 with custom dark-mode Stitch design token system.

## Backend Package Structure

```text
in.guvi.server/
  auth/
    AuthController, AuthService, JwtService, JwtAuthenticationFilter, CustomUserDetailsService
    domain/ Role, User
    dto/ RegisterRequest, LoginRequest, AuthResponse, TokenRefreshRequest
  user/
    UserController, AdminUserController, UserService, UserRepository
    dto/ UserUpdateRequest, UserResponse
  property/
    PropertyController, AdminPropertyController, PropertyService, PropertyRepository, PropertySpecification
    domain/ Property, PropertyImage, PropertyType, PropertyStatus
    dto/ PropertyRequest, PropertyResponse, PropertySummaryResponse, PropertySearchParams
  reservation/
    ReservationController, ReservationService, ReservationRepository, CartRepository, OrderRepository
    domain/ CartItem, BookingOrder, Reservation
  upload/
    CloudinaryService, UploadController
  config/
    SecurityConfig, OpenApiConfig, RedisConfig, JpaConfig
  common/
    ApiResponse, PageResponse, ErrorResponse, GlobalExceptionHandler
```

## Frontend Modular Structure (Enterprise Flat Feature Architecture)

```text
client/src/
  app/
    router.tsx
    queryClient.ts
  features/
    auth/
      api.ts
      AuthProvider.tsx
      RequireAuth.tsx
      RequireAdmin.tsx
      tokenStorage.ts
      LoginPage.tsx
      RegisterPage.tsx
    properties/
      api.ts
      PublicListingsPage.tsx, PropertyDetailPage.tsx, PropertyFormPage.tsx, PropertyCard.tsx, ImageUpload.tsx
      components/ (HeroBanner, StickyFilterBar, NestedLocationSelector, FilterDropdown, MoreFiltersModal, ReserveDialog, PropertyHeader, PropertyGallery, PropertySpecsSection, ReservationWidget)
      constants/ (locationData.ts, pricePresets.ts)
    dashboard/
      cartApi.ts, reservationApi.ts
      CustomerDashboardPage.tsx, CartPage.tsx
      components/ (DashboardStatsOverview, CustomerReservationsTable, SellerListingsTable, SellerReservationsTable)
    admin/
      api.ts
      AdminDashboardPage.tsx, AdminUsersPage.tsx, AdminListingsPage.tsx
      components/ (AdminStatsCards, AdminPendingSellersBox)
  components/
    ui/ (button, input, form, dialog, tabs, badge, avatar, dropdown-menu, EmptyState, Spinner)
    layout/ (AppShell, Navbar)
  lib/
    axiosClient.ts
    types.ts, formatters.ts, toast.ts
```

## Entity Models

### User
- `id: UUID`
- `name: String`
- `email: String` (unique, lowercase)
- `passwordHash: String`
- `role: Role` (`CUSTOMER` | `PENDING_SELLER` | `SELLER` | `ADMIN`)
- `status: String` (`PENDING` | `APPROVED` | `REJECTED`)
- `createdAt`, `updatedAt`

### Property
- `id: UUID`
- `title: String`, `description: String`, `price: BigDecimal`
- `type: PropertyType` (`SALE` | `RENT`)
- `status: PropertyStatus` (`PENDING` | `APPROVED` | `REJECTED`)
- `location: String`, `contactName`, `contactEmail`, `contactPhone`
- `bedrooms: Integer`, `bathrooms: Integer`, `area: Integer` (carpet area sqft)
- `furnishingStatus`, `amenities`, `maintenanceFees`, `taxes`, `ownershipType`, `virtualTourUrl`
- `owner: User`, `images: List<PropertyImage>`
- `dateListed`, `createdAt`, `updatedAt`

### Reservation
- `id: UUID`
- `property: Property`
- `customer: User`
- `startDate: LocalDate`, `endDate: LocalDate`
- `status: String` (`PENDING` | `APPROVED` | `REJECTED`)
- `createdAt`

## API Surface Summary

### Auth & User
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Properties
- `GET /api/properties` (Public search, APPROVED only)
- `GET /api/properties/{id}` (Public detail)
- `POST /api/properties` (Seller creation)
- `PUT /api/properties/{id}` (Seller update)
- `DELETE /api/properties/{id}` (Seller delete)
- `GET /api/me/properties` (Seller's properties)

### Cart & Reservations
- `GET /api/cart` (Customer cart)
- `POST /api/cart` (Add holding item to cart)
- `DELETE /api/cart/{id}` (Remove item)
- `GET /api/reservations/customer` (My reservations)
- `GET /api/reservations/seller` (Incoming reservations for seller)
- `PATCH /api/reservations/{id}/approve` (Seller approve)
- `PATCH /api/reservations/{id}/reject` (Seller reject)

### Admin
- `GET /api/admin/users`
- `PUT /api/admin/users/{id}` (Approve/Reject seller roles)
- `GET /api/admin/properties`
- `PATCH /api/admin/properties/{id}/approve`
- `PATCH /api/admin/properties/{id}/reject`

## Database Migrations

- `V1__create_users_table.sql`
- `V2__seed_admin_user.sql`
- `V3__create_properties_table.sql`
- `V4__create_property_images_table.sql`
- `V5__add_indexes.sql`
- `V6__expand_property_attributes.sql`
- `V7__create_reservations_tables.sql`
