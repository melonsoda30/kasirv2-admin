import { queryOptions } from '@tanstack/react-query'
import { adminRequest } from './admin-api'

type DashboardKpi = {
  key: string
  label: string
  value: number
  delta_pct: number | null
  delta_dir: 'up' | 'down' | 'flat'
  delta_positive: boolean
  format: 'currency' | 'number' | 'percent'
}

export type ExpiringLicense = {
  id: number
  license_key: string
  company_name: string
  plan: string
  expires_at: string
  days_left: number
}

export type PlanDistributionEntry = { plan_id: number; plan: string; code: string; total: number; pct: number }
export type DashboardActivity = { id: number; type: string; title: string; detail: string; created_at: string }

type DashboardSummary = {
  period: { chart_months: number }
  kpi: DashboardKpi[]
  revenue_series: { key: string; label: string; year: number; value: number }[]
  plan_distribution: PlanDistributionEntry[]
  plan_total: number
  expiring: ExpiringLicense[]
  status_summary: { expiring: number; pending: number }
  activity: DashboardActivity[]
}

const dashboardKey = ['admin', 'dashboard'] as const
export const dashboardQuery = (months: number) => queryOptions({
  queryKey: [...dashboardKey, months],
  queryFn: async ({ signal }) => {
    const { data } = await adminRequest<DashboardSummary>('dashboard', 'summary', {
      params: { months: String(months) }, signal,
    })
    return data
  },
  staleTime: 30_000,
})

const licenseFormKey = ['admin', 'license-form'] as const
export const licenseCustomersQuery = (search: string, page: number) => queryOptions({
  queryKey: [...licenseFormKey, 'customers', search, page],
  queryFn: ({ signal }) => adminRequest<{ id: number; company_name: string }[]>('customer', 'list_customer', {
    params: { status: 'active', q: search, page: String(page) }, signal,
  }),
  staleTime: 30_000,
})

export const licensePlansQuery = queryOptions({
  queryKey: [...licenseFormKey, 'plans'],
  queryFn: async ({ signal }) => {
    const { data } = await adminRequest<
      { id: number; name: string; product_name: string; price: number; status: string }[]
    >('product', 'list_plan', { signal })
    return data.filter((plan) => plan.status === 'active')
  },
  staleTime: 30_000,
})

type IssueLicenseInput = {
  customer_id: number
  plan_id: number
  account_role: 'owner' | 'staff'
  account_name: string
  account_email: string
  store_ref: string
}

export function issueLicense(body: IssueLicenseInput) {
  return adminRequest<{ id: number; license_key: string }>('license', 'issue_license', { body })
}

export function renewLicense(id: number) {
  return adminRequest<{ id: number; expires_at: string }>('license', 'renew_license', { body: { id } })
}

export { dashboardKey }
