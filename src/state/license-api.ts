import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import type { LicenseFilter, LicenseRoleFilter } from '../licenses'
import { AdminApiError, adminRequest } from './admin-api'
import type { LicenseSearch } from './route-search'

export const licenseListKey = ['admin', 'licenses'] as const
export const defaultLicensePageSize = 25

export type LicenseListItem = {
  id: number
  license_key: string
  plan_id?: number | null
  plan: string
  plan_code: string
  billing_cycle: string
  product: string
  product_id?: number | null
  device_used: number
  device_limit: number
  user_limit: number
  starts_at: string | null
  expires_at: string | null
  auto_renew: boolean
  notes?: string | null
  issued_at: string | null
  status: Exclude<LicenseFilter, 'all'>
  status_label: string
  account_role: Exclude<LicenseRoleFilter, 'all'>
  account_role_label: string
  account_ref: string | null
  account_name: string | null
  account_email: string | null
  customer_id: number | null
  company_name: string | null
  customer_code: string | null
  customer_email: string | null
}

export type ManualLicenseStatus = 'active' | 'suspended' | 'revoked'

export const licensePaymentMethods = ['transfer', 'va', 'qris', 'card', 'manual'] as const

type UpdateLicenseInput = {
  id: number
  plan_id?: number
  device_limit?: number
  user_limit?: number
  auto_renew?: boolean
  notes?: string
}

type RenewLicenseInput = {
  id: number
  plan_id?: number
  duration_months?: number
  record_payment?: boolean
  amount?: number
  method?: (typeof licensePaymentMethods)[number]
  payment_note?: string
}

type RenewedLicense = {
  id: number
  old_expires_at: string | null
  expires_at: string
  invoice_no: string | null
  amount: number | null
  plan_id: number
  plan: string
  duration_months: number
}

export function updateLicense(body: UpdateLicenseInput) {
  return adminRequest<unknown>('license', 'update_license', { body })
}

export function renewLicense(body: RenewLicenseInput) {
  return adminRequest<RenewedLicense>('license', 'renew_license', { body })
}

export function setLicenseStatus(body: { id: number; status: ManualLicenseStatus; reason?: string }) {
  return adminRequest<unknown>('license', 'set_status', { body })
}

type LicenseListMeta = {
  page: number
  per_page: number
  total: number
  total_pages: number
}

type LicenseListSummary = Record<Exclude<LicenseFilter, 'trial'>, number> & { trial?: number }

function isCount(value: number) {
  return Number.isSafeInteger(value) && value >= 0
}

function licenseParams(search: LicenseSearch) {
  return {
    q: search.q?.trim() ?? '',
    status: search.status ?? 'all',
    plan_id: String(search.plan_id ?? 0),
    account_role: search.account_role ?? 'all',
    page: String(search.page ?? 1),
    per_page: String(search.per_page ?? defaultLicensePageSize),
  }
}

async function listLicenses(params: ReturnType<typeof licenseParams>, signal?: AbortSignal) {
  const { data, meta, summary } = await adminRequest<LicenseListItem[], LicenseListMeta, LicenseListSummary>(
    'license', 'list_license', { params, signal },
  )
  if (!Array.isArray(data) || !meta || !summary || !isCount(meta.page) || meta.page < 1 ||
    !isCount(meta.per_page) || meta.per_page < 5 || meta.per_page > 100 ||
    !isCount(meta.total) || !isCount(meta.total_pages) || !isCount(summary.all)) {
    throw new AdminApiError('Respons daftar lisensi tidak lengkap.')
  }
  return { data, meta, summary }
}

export function licensesQuery(search: LicenseSearch) {
  const params = licenseParams(search)
  return queryOptions({
    queryKey: [...licenseListKey, params],
    queryFn: ({ signal }) => listLicenses(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}

export async function listLicensesForExport(search: LicenseSearch, signal: AbortSignal) {
  const params = licenseParams({ ...search, page: 1, per_page: 100 })
  const { data, meta } = await listLicenses(params, signal)
  const licenses = new Map(data.map((row) => [row.id, row]))
  for (let page = 2; page <= meta.total_pages; page += 1) {
    const next = await listLicenses({ ...params, page: String(page) }, signal)
    if (next.meta.page !== page || !next.data.length) break
    for (const row of next.data) licenses.set(row.id, row)
  }
  return [...licenses.values()]
}
