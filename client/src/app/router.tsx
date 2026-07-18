import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import { AppShell } from '../components/layout/AppShell';
import { PublicListingsPage } from '../features/properties/PublicListingsPage';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { PropertyDetailPage } from '../features/properties/PropertyDetailPage';
import { CustomerDashboardPage } from '../features/dashboard/CustomerDashboardPage';
import { PropertyFormPage } from '../features/properties/PropertyFormPage';
import { AdminDashboardPage } from '../features/admin/AdminDashboardPage';
import { AdminUsersPage } from '../features/admin/AdminUsersPage';
import { AdminListingsPage } from '../features/admin/AdminListingsPage';
import { RequireAuth } from '../features/auth/RequireAuth';
import { RequireAdmin } from '../features/auth/RequireAdmin';
import { CartPage } from '../features/dashboard/CartPage';
import { ErrorPage } from '../components/pages/ErrorPage';
import { NotFoundPage } from '../components/pages/NotFoundPage';

// Root Route - renders the AppShell wrapper
const rootRoute = createRootRoute({
  component: AppShell,
  errorComponent: ({ error, reset }) => <ErrorPage error={error as Error} reset={reset} />,
  notFoundComponent: () => <NotFoundPage />,
});

export interface PropertySearch {
  type?: 'SALE' | 'RENT';
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  keyword?: string;
  page?: number;
  size?: number;
}

// Public Routes
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: (search: Record<string, unknown>): PropertySearch => {
    return {
      type: (search.type === 'SALE' || search.type === 'RENT') ? search.type : undefined,
      location: typeof search.location === 'string' && search.location ? search.location : undefined,
      minPrice: search.minPrice ? Number(search.minPrice) : undefined,
      maxPrice: search.maxPrice ? Number(search.maxPrice) : undefined,
      keyword: typeof search.keyword === 'string' && search.keyword ? search.keyword : undefined,
      page: search.page ? Number(search.page) : undefined,
      size: search.size ? Number(search.size) : undefined,
    };
  },
  component: PublicListingsPage,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  component: RegisterPage,
});

const propertyDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/properties/$id',
  component: PropertyDetailPage,
});

// Protected Customer Routes
const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  component: () => (
    <RequireAuth>
      <CustomerDashboardPage />
    </RequireAuth>
  ),
});

const cartRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/cart',
  component: () => (
    <RequireAuth>
      <CartPage />
    </RequireAuth>
  ),
});

const propertyCreateRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard/properties/new',
  component: () => (
    <RequireAuth>
      <PropertyFormPage mode="create" />
    </RequireAuth>
  ),
});

const propertyEditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard/properties/$id/edit',
  component: () => (
    <RequireAuth>
      <PropertyFormPage mode="edit" />
    </RequireAuth>
  ),
});

// Protected Admin Routes
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: () => (
    <RequireAdmin>
      <AdminDashboardPage />
    </RequireAdmin>
  ),
});

const adminUsersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/users',
  component: () => (
    <RequireAdmin>
      <AdminUsersPage />
    </RequireAdmin>
  ),
});

const adminListingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/listings',
  component: () => (
    <RequireAdmin>
      <AdminListingsPage />
    </RequireAdmin>
  ),
});

// Register route tree
const routeTree = rootRoute.addChildren([
  indexRoute,
  loginRoute,
  registerRoute,
  propertyDetailRoute,
  dashboardRoute,
  cartRoute,
  propertyCreateRoute,
  propertyEditRoute,
  adminRoute,
  adminUsersRoute,
  adminListingsRoute,
]);

// Instantiate router
export const router = createRouter({ routeTree });

// Register router for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
