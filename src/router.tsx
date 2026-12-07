import { createRootRoute, createRoute, createRouter, lazyRouteComponent, redirect } from '@tanstack/react-router'
import NotFoundPage from './pages/NotFoundPage'
import { LoginSkeleton, RouteSkeleton } from './components/RouteSkeleton'
import { searchText, validateLicenseSearch } from './state/route-search'
import { adminRouteId, paths } from './routes'
import { getActiveAdmin } from './state/auth-session'

const root = createRootRoute({
  notFoundComponent: NotFoundPage,
})

const login = createRoute({
  getParentRoute: () => root,
  path: paths.login,
  validateSearch: (search: Record<string, unknown>): { redirect?: string; reason?: 'unavailable' | 'expired' } => ({
    redirect: searchText(search.redirect),
    reason: search.reason === 'unavailable' || search.reason === 'expired' ? search.reason : undefined,
  }),
  component: lazyRouteComponent(() => import('./pages/LoginPage')),
  pendingComponent: LoginSkeleton,
})

const admin = createRoute({
  getParentRoute: () => root,
  id: adminRouteId,
  beforeLoad: async () => ({ admin: await getActiveAdmin().catch(() => null) }),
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
const customers = createRoute({
  getParentRoute: () => admin,
  path: paths.customers,
  beforeLoad: ({ context, location }) => {
    if (!context.admin) {
      throw redirect({ to: paths.login, search: { redirect: location.href }, replace: true })
    }
  },
  component: lazyRouteComponent(() => import('./pages/CustomersPage')),
})
const customerDetail = createRoute({
  getParentRoute: () => admin,
  path: paths.customerDetail,
  beforeLoad: ({ context, location }) => {
    if (!context.admin) {
      throw redirect({ to: paths.login, search: { redirect: location.href }, replace: true })
    }
  },
  component: lazyRouteComponent(() => import('./pages/CustomerDetailPage')),
})
const products = createRoute({
  getParentRoute: () => admin,
  path: paths.products,
  beforeLoad: ({ context, location }) => {
    if (!context.admin) {
      throw redirect({ to: paths.login, search: { redirect: location.href }, replace: true })
    }
  },
  component: lazyRouteComponent(() => import('./pages/ProductsPage')),
})
const devices = createRoute({ getParentRoute: () => admin, path: paths.devices, component: lazyRouteComponent(() => import('./pages/DevicesPage')) })
const notFound = createRoute({ getParentRoute: () => admin, path: '$', component: NotFoundPage })

export const router = createRouter({
  routeTree: root.addChildren([login, admin.addChildren([index, dashboard, licenses, customers, customerDetail, products, devices, notFound])]),
  trailingSlash: 'never',
  defaultPendingComponent: RouteSkeleton,
  defaultPendingMs: 250,
  defaultPendingMinMs: 0,
})

declare module '@tanstack/react-router' {
  interface Register { router: typeof router }
}
