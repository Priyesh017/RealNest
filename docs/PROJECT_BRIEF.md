# RealNest Project Brief

## Objective

Build a production-minded real estate platform for listing, browsing, approving, reserving, and managing properties for sale or rent across India.

## User Roles

### Customer
- Register and log in with instant access.
- Search and filter public approved listings by location, price, type, and keywords.
- View detailed property pages with photo galleries, specifications, amenities, and owner contact information.
- Reserve property holding deposits online (~2% deposit) for specific start/end dates.
- Manage active holding bookings and shopping cart.

### Seller
- Register as a Seller subject to administrative approval (`PENDING_SELLER` -> `SELLER`).
- Blocked from dashboard access until explicitly approved by an Admin.
- Once approved, create, edit, delete, and manage owned property listings with a minimum 5-image gallery requirement (or auto-generate dummy images).
- View incoming customer holding reservations and approve or reject holding requests.

### Admin
- Access Admin Control Center metrics and moderation desk.
- Review pending seller registrations and approve or reject seller applications.
- Review, approve, reject, and delete property listings in the moderation queue.
- Manage all users and system roles.

## Core Features

- JWT authentication with 15-minute access token + 7-day opaque refresh token + Redis token denylist.
- Seller registration approval workflow (`PENDING_SELLER` status gate).
- Property CRUD with strict ownership validation and multi-image Cloudinary upload (minimum 5 images required for approval).
- Online holding deposit reservation system with shopping cart and seller approval workflow.
- Advanced search with hierarchical Indian state/city picker, price range presets, and keyword filtering.
- Enterprise modular React architecture with TanStack Router, React Query v5, Axios, React Hook Form, Zod, Tailwind CSS v4, and custom toast notifications.
- OpenAPI/Swagger documentation (`/swagger-ui.html`).
- Comprehensive backend automated test suite (JUnit 5, Mockito, MockMvc).

## Non-Goals For MVP

- Real credit card / payment gateway processing (simulated via 2% holding calculation).
- Live real-time chat between buyer and seller.
- Interactive map/geocoding integrations.
- Mortgage calculators.
