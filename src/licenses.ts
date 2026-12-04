import type { License } from './data'

export const statusFilters = [
  ['all', 'Semua'], ['active', 'Aktif'], ['expiring', 'Segera berakhir'], ['pending', 'Menunggu bayar'],
  ['expired', 'Kedaluwarsa'], ['suspended', 'Ditangguhkan'], ['revoked', 'Dicabut'],
] as const
export type LicenseFilter = (typeof statusFilters)[number][0]

export function licenseBucket(row: License) { return row.status === 'trial' ? 'active' : row.status }
export function matchesLicense(row: License, query: string) {
  return [row.key, row.account, row.customer, row.customerId, row.email].some((field) => field.toLowerCase().includes(query.trim().toLowerCase()))
}
