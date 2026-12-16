import { createRootRoute, createRoute, createRouter, lazyRouteComponent, redirect } from '@tanstack/react-router'
import NotFoundPage from './pages/NotFoundPage'
import { LoginSkeleton } from './components/LoginSkeleton'
import { RouteSkeleton } from './components/RouteSkeleton'
import { searchText, validateLicenseSearch, validatePaymentSearch } from './state/route-search'
import { adminRouteId, paths } from './routes'
import { checkAdminSession } from './state/auth-session'

const root = createRootRoute({
  notFoundComponent: NotFoundPage,
})

const login = createRoute({
  getParentRoute: () => root,
  path: paths.login,
  validateSearch: (search: Record<string, unknown>): { redirect?: string; reason?: 'unavailable' | 'expired' | 'password-changed' | 'admin-updated' } => ({
    redirect: searchText(search.redirect),
    reason: search.reason === 'unavailable' || search.reason === 'expired' ||
      search.reason === 'password-changed' || search.reason === 'admin-updated' ? search.reason : undefined,
  }),
  component: lazyRouteComponent(() => import('./pages/LoginPage')),
  pendingComponent: LoginSkeleton,
})

const admin = createRoute({
  getParentRoute: () => root,
  id: adminRouteId,
  beforeLoad: async ({ location }) => {
    const { admin, reason } = await checkAdminSession()
    if (!admin) {
      throw redirect({ to: paths.login, search: { redirect: location.href, reason }, replace: true })
    }
    return { admin }
  },
  component: lazyRouteComponent(() => import('./layouts/AdminLayout')),
})

const index = createRoute({
  getParentRoute: () => admin,
  path: '/',
  beforeLoad: () => { throw redirect({ to: paths.dashboard, replace: true }) },
})

const dashboard = createRoute({ getParentRoute: () => admin, path: paths.dashboard, component: lazyRouteComponent(() => import('./pages/DashboardPage')) })
const licenses = createRoute({
  getParentRoute: () => admin,
  path: paths.licenses,
  validateSearch: validateLicenseSearch,
  component: lazyRouteComponent(() => import('./pages/LicensesPage')),
})
const payments = createRoute({
  getParentRoute: () => admin,
  path: paths.payments,
  validateSearch: validatePaymentSearch,
  component: lazyRouteComponent(() => import('./pages/PaymentsPage')),
})
const customers = createRoute({
  getParentRoute: () => admin,
  path: paths.customers,
  component: lazyRouteComponent(() => import('./pages/CustomersPage')),
})
const customerDetail = createRoute({
  getParentRoute: () => admin,
  path: paths.customerDetail,
  component: lazyRouteComponent(() => import('./pages/CustomerDetailPage')),
})
const products = createRoute({
  getParentRoute: () => admin,
  path: paths.products,
  component: lazyRouteComponent(() => import('./pages/ProductsPage')),
})
const profile = createRoute({
  getParentRoute: () => admin,
  path: paths.profile,
  component: lazyRouteComponent(() => import('./pages/ProfilePage')),
})
const admins = createRoute({
  getParentRoute: () => admin,
  path: paths.admins,
  component: lazyRouteComponent(() => import('./pages/AdminsPage')),
})
const notFound = createRoute({ getParentRoute: () => admin, path: '$', component: NotFoundPage })

export const router = createRouter({
  routeTree: root.addChildren([login, admin.addChildren([index, dashboard, licenses, payments, customers, customerDetail, products, profile, admins, notFound])]),
  trailingSlash: 'never',
  defaultPendingComponent: RouteSkeleton,
  defaultPendingMs: 250,
  defaultPendingMinMs: 0,
})

declare module '@tanstack/react-router' {
  interface Register { router: typeof router }
}
