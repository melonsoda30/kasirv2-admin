import { statusFilters, type LicenseFilter } from '../licenses'

export type LicenseSearch = {
  q?: string
  plan?: string
  date?: string
  status?: Exclude<LicenseFilter, 'all'>
  page?: number
}

export function searchText(value: unknown) {
  if (typeof value === 'string') return value || undefined
  if (typeof value === 'boolean' || typeof value === 'number' || value === null) return String(value)
  return undefined
}

export function validateLicenseSearch(search: Record<string, unknown>): LicenseSearch {
  const status = statusFilters.find(([key]) => key !== 'all' && key === search.status)?.[0]
  const page = Number(search.page)
  return {
    q: searchText(search.q),
    plan: searchText(search.plan),
    date: typeof search.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(search.date) ? search.date : undefined,
    status: status === 'all' ? undefined : status,
    page: Number.isSafeInteger(page) && page > 1 ? page : undefined,
  }
}
