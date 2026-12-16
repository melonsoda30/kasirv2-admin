import { licenseRoleFilters, statusFilters, type LicenseFilter, type LicenseRoleFilter } from '../licenses'
import { paymentStatusFilters, type PaymentStatus } from './payment-api'

export type LicenseSearch = {
  q?: string
  plan_id?: number
  account_role?: Exclude<LicenseRoleFilter, 'all'>
  status?: Exclude<LicenseFilter, 'all'>
  page?: number
  per_page?: number
}

export type PaymentSearch = {
  q?: string
  status?: PaymentStatus
  customer_id?: number
  page?: number
  per_page?: number
}

export function searchText(value: unknown) {
  if (typeof value === 'string') return value || undefined
  if (typeof value === 'boolean' || typeof value === 'number' || value === null) return String(value)
  return undefined
}

export function validateLicenseSearch(search: Record<string, unknown>): LicenseSearch {
  const status = statusFilters.find(([key]) => key === search.status)?.[0]
  const accountRole = licenseRoleFilters.find(([key]) => key === search.account_role)?.[0]
  const page = searchInteger(search.page)
  const planId = searchInteger(search.plan_id ?? search.plan)
  const perPage = searchInteger(search.per_page)
  return {
    q: searchText(search.q),
    plan_id: planId && planId > 0 ? planId : undefined,
    account_role: accountRole === 'all' ? undefined : accountRole,
    status: status === 'all' ? undefined : status,
    page: page && page > 1 ? page : undefined,
    per_page: perPage && perPage >= 5 && perPage <= 100 ? perPage : undefined,
  }
}

export function validatePaymentSearch(search: Record<string, unknown>): PaymentSearch {
  const status = paymentStatusFilters.find(([key]) => key === search.status)?.[0]
  const customerId = searchInteger(search.customer_id)
  const page = searchInteger(search.page)
  const perPage = searchInteger(search.per_page)
  return {
    q: searchText(search.q),
    status: status === 'all' ? undefined : status,
    customer_id: customerId && customerId > 0 ? customerId : undefined,
    page: page && page > 1 ? page : undefined,
    per_page: perPage && perPage >= 5 && perPage <= 100 ? perPage : undefined,
  }
}

function searchInteger(value: unknown) {
  if (typeof value !== 'number' && !(typeof value === 'string' && /^\d+$/.test(value))) return
  const number = Number(value)
  return Number.isSafeInteger(number) ? number : undefined
}
