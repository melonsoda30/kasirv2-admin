import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import type { LicenseFilter, LicenseRoleFilter } from '../licenses'
import { AdminApiError, adminBlobRequest, adminRequest } from './admin-api'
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
  starts_at: string | null
  expires_at: string | null
  auto_renew: boolean
  notes?: string | null
  issued_at: string | null
  status: Exclude<LicenseFilter, 'all'>
  status_label: string
  account_role: Exclude<LicenseRoleFilter, 'all'>
  account_role_label: string
  store_ref?: string | null
  account_ref: string | null
  account_name: string | null
  account_email: string | null
  customer_id: number | null
  company_name: string | null
  customer_code: string | null
  customer_email: string | null
}

export type LicenseDetailRecord = LicenseListItem & {
  price?: number | null
  price_text?: string | null
  notes?: string | null
  last_renewed_at?: string | null
}

export type LicenseDetailPayment = {
  id: number
  invoice_no: string
  amount: number
  amount_text?: string | null
  method: string | null
  status: string
  period_start: string | null
  period_end: string | null
  paid_at: string | null
  gateway?: string | null
  gateway_status?: string | null
  payment_url?: string | null
  expires_at?: string | null
}

export type LicenseDetailActivity = {
  id: number
  title: string
  detail: string | null
  actor_name: string | null
  created_at: string
}

export type LicenseStoreAccount = {
  id: number
  license_key: string
  account_name: string | null
  account_email?: string | null
  account_role: Exclude<LicenseRoleFilter, 'all'>
  account_role_label: string
  plan?: string | null
  expires_at: string | null
  status: Exclude<LicenseFilter, 'all'>
  status_label: string
}

export type LicenseDetailData = {
  license: LicenseDetailRecord
  payments: LicenseDetailPayment[]
  activity: LicenseDetailActivity[]
  accounts: LicenseStoreAccount[]
}

export function licenseDetailQuery(id: number) {
  return queryOptions({
    queryKey: [...licenseListKey, 'detail', id] as const,
    queryFn: async ({ signal }) => {
      const { data } = await adminRequest<LicenseDetailData>('license', 'detail_license', {
        params: { id: String(id) },
        signal,
      })
      if (!data?.license) {
        throw new AdminApiError('Respons detail lisensi tidak lengkap.')
      }
      return {
        license: data.license,
        payments: Array.isArray(data.payments) ? data.payments : [],
        activity: Array.isArray(data.activity) ? data.activity : [],
        accounts: Array.isArray(data.accounts) ? data.accounts : [],
      }
    },
    staleTime: 30_000,
  })
}

export type ManualLicenseStatus = 'active' | 'suspended' | 'revoked'

export const licensePaymentMethods = ['transfer', 'va', 'qris', 'card', 'manual'] as const

type UpdateLicenseInput = {
  id: number
  plan_id?: number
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

export function exportLicensesCsv(status: LicenseFilter = 'all', signal?: AbortSignal) {
  return adminBlobRequest('license', 'export_csv', {
    params: { status },
    signal,
  })
}
