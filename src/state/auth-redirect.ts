import { paths } from '../routes'

const panelPaths = new Set<string>([paths.dashboard, paths.licenses, paths.customers, paths.products, paths.devices, paths.profile, paths.admins])

export function loginDestination(value?: string) {
  if (!value?.startsWith('/') || value.startsWith('//')) return paths.dashboard
  try {
    const url = new URL(value, window.location.origin)
    if (url.origin !== window.location.origin) return paths.dashboard
    const pathname = url.pathname.replace(/\/$/, '')
    if (panelPaths.has(pathname) || /^\/pelanggan\/[^/]+$/.test(pathname)) {
      return pathname + url.search + url.hash
    }
  } catch { /* Invalid return addresses fall back to the dashboard. */ }
  return paths.dashboard
}
