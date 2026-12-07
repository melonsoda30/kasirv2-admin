import type { License } from './data'

export const customerStatusLabels = {
  all: 'Semua status',
  active: 'Aktif',
  suspended: 'Ditangguhkan',
  deleted: 'Dihapus',
} as const

export type CustomerStatusFilter = keyof typeof customerStatusLabels

export function isCustomerStatusFilter(value: unknown): value is CustomerStatusFilter {
  return typeof value === 'string' && Object.hasOwn(customerStatusLabels, value)
}

export function customerList(licenses: License[]) {
  return [...new Map(licenses.filter((row) => row.role === 'Pemilik').map((row) => [row.customerId, row])).values()]
}

export function isActiveAccount({ status }: License) {
  return status === 'active' || status === 'expiring' || status === 'trial'
}
