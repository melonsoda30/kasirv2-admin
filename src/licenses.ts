import type { License } from './data'

export const statusFilters = [
  ['all', 'Semua'], ['active', 'Aktif'], ['expiring', 'Segera berakhir'], ['pending', 'Menunggu bayar'],
  ['expired', 'Kedaluwarsa'], ['suspended', 'Ditangguhkan'], ['revoked', 'Dicabut'], ['trial', 'Trial'],
] as const
export type LicenseFilter = (typeof statusFilters)[number][0]

export const licenseRoleFilters = [
  ['all', 'Semua peran'], ['owner', 'Pemilik'], ['staff', 'Kasir'],
] as const
export type LicenseRoleFilter = (typeof licenseRoleFilters)[number][0]

export function matchesLicense(row: License, query: string) {
  return [row.key, row.account, row.customer, row.customerId, row.email].some((field) => field.toLowerCase().includes(query.trim().toLowerCase()))
}
