import { queryOptions } from '@tanstack/react-query'
import { adminRequest } from './admin-api'
import { defaultCustomerPageSize, listCustomers } from './customer-api'
import { catalogPlansQuery } from './product-api'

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
  queryFn: ({ signal }) => listCustomers(search, 'active', page, defaultCustomerPageSize, signal),
  staleTime: 30_000,
})

export const licensePlansQuery = queryOptions({
  ...catalogPlansQuery,
  select: (plans) => plans.filter((plan) => plan.status === 'active'),
})

type IssueLicenseInput = {
  customer_id: number
  plan_id: number
  auto_renew?: boolean
  notes?: string
  account_role?: 'owner' | 'staff'
  store_ref?: string
  account_ref?: string
  account_name?: string
  account_email?: string
}

type IssuedLicense = {
  id: number
  license_key: string
  starts_at?: string
  expires_at?: string
  account_role?: 'owner' | 'staff'
  store_ref?: string | null
}

export function issueLicense(body: IssueLicenseInput) {
  return adminRequest<IssuedLicense>('license', 'issue_license', { body })
}

export { dashboardKey }
