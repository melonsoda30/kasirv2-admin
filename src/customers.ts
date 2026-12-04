import type { License } from './data'

export function customerList(licenses: License[]) {
  return [...new Map(licenses.filter((row) => row.role === 'Pemilik').map((row) => [row.customerId, row])).values()]
}

export function isActiveAccount({ status }: License) {
  return status === 'active' || status === 'expiring' || status === 'trial'
}
