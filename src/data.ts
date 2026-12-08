export const rupiah = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })
export const money = (value: number) => `Rp ${rupiah.format(value)}`
export const compactMoney = (value: number) =>
  value >= 1_000_000 ? `Rp ${(value / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt` : money(value)

export const statuses = {
  active: 'Aktif', expiring: 'Segera Berakhir', pending: 'Menunggu Pembayaran',
  expired: 'Kedaluwarsa', suspended: 'Ditangguhkan', revoked: 'Dicabut', trial: 'Trial',
} as const

export type Status = keyof typeof statuses
export type License = {
  key: string
  account: string
  role: 'Pemilik' | 'Kasir'
  customer: string
  customerId: string
  email: string
  planId: string
  used: number
  limit: number
  expires: string
  value: number
  status: Status
  statusLabel: string
  days?: number
}

export type Plan = {
  id: string
  name: string
  code: string
  planType?: string
  months: number
  price: number
  perMonth: number
  devices: number
  users: number
  features: string[]
  badge: string
  order: number
  enabled: boolean
  sold: number
  mrr: number
}

const planFeatures = ['1 akun per lisensi', 'Transaksi tanpa batas', 'Laporan penjualan', 'Manajemen stok', 'Dukungan pelanggan']

export const initialPlans: Plan[] = [
  { id: '1', name: '1 Bulan', code: 'KASIR-1M', planType: 'Starter', months: 1, price: 50_000, perMonth: 50_000, devices: 1, users: 1, features: planFeatures, badge: '', order: 1, enabled: true, sold: 672, mrr: 33_600_000 },
  { id: '6', name: '6 Bulan', code: 'KASIR-6M', planType: 'Pro', months: 6, price: 270_000, perMonth: 45_000, devices: 3, users: 1, features: [...planFeatures, 'Ekspor laporan'], badge: 'Hemat', order: 2, enabled: true, sold: 388, mrr: 17_460_000 },
  { id: '12', name: '12 Bulan', code: 'KASIR-12M', planType: 'Enterprise', months: 12, price: 480_000, perMonth: 40_000, devices: 10, users: 1, features: [...planFeatures, 'Ekspor laporan', 'Dukungan prioritas'], badge: 'Paling Hemat', order: 3, enabled: true, sold: 224, mrr: 8_960_000 },
]

export function getPlanType(plan: Plan) {
  return plan.planType?.trim() || initialPlans.find(({ id }) => id === plan.id)?.planType
}

type LicenseSeed = Omit<License, 'statusLabel'>
const licenseSeeds: LicenseSeed[] = [
  { key: 'LIC-KASI-8F3K-92XM', account: 'Toko Sejahtera', role: 'Pemilik', customer: 'PT Sinar Abadi', customerId: 'CUS-2481', email: 'owner@tokosejahtera.id', planId: '6', used: 3, limit: 3, expires: '2027-06-12', value: 270_000, status: 'active' },
  { key: 'LIC-KASI-7K2M-9QX4', account: 'Budi Santoso', role: 'Kasir', customer: 'PT Sinar Abadi', customerId: 'CUS-2481', email: 'budi@tokosejahtera.id', planId: '1', used: 1, limit: 1, expires: '2027-01-12', value: 50_000, status: 'active' },
  { key: 'LIC-KASI-5T8N-3WQZ', account: 'Sari Dewi', role: 'Kasir', customer: 'PT Sinar Abadi', customerId: 'CUS-2481', email: 'sari@tokosejahtera.id', planId: '1', used: 0, limit: 1, expires: '', value: 50_000, status: 'pending' },
  { key: 'LIC-KASI-7D2Q-44PL', account: 'CV Karya Mandiri', role: 'Pemilik', customer: 'CV Karya Mandiri', customerId: 'CUS-2482', email: 'owner@karyamandiri.id', planId: '12', used: 8, limit: 10, expires: '2026-12-05', value: 480_000, status: 'expiring', days: 2 },
  { key: 'LIC-KASI-2K9P-7DLW', account: 'PT Berkah Digital', role: 'Pemilik', customer: 'PT Berkah Digital', customerId: 'CUS-2483', email: 'owner@berkahdigital.id', planId: '1', used: 1, limit: 1, expires: '2026-12-07', value: 50_000, status: 'expiring', days: 4 },
  { key: 'LIC-KASI-2H8V-63KD', account: 'CV Sumber Rejeki', role: 'Pemilik', customer: 'CV Sumber Rejeki', customerId: 'CUS-2484', email: 'owner@sumberrejeki.id', planId: '6', used: 2, limit: 3, expires: '2026-12-09', value: 270_000, status: 'expiring', days: 6 },
  { key: 'LIC-KASI-7Y3M-91BX', account: 'PT Anugerah Jaya', role: 'Pemilik', customer: 'PT Anugerah Jaya', customerId: 'CUS-2485', email: 'owner@anugerahjaya.id', planId: '1', used: 1, limit: 1, expires: '2026-12-10', value: 50_000, status: 'expiring', days: 7 },
  { key: 'LIC-KASI-5M3T-81XR', account: 'Tokopedia Seller Center', role: 'Pemilik', customer: 'Tokopedia Seller Center', customerId: 'CUS-2486', email: 'owner@tokped-seller.id', planId: '6', used: 2, limit: 3, expires: '2026-11-19', value: 270_000, status: 'expired' },
  { key: 'LIC-KASI-9J4B-66WY', account: 'CV Mitra Sejahtera', role: 'Pemilik', customer: 'CV Mitra Sejahtera', customerId: 'CUS-2487', email: 'owner@mitrasejahtera.id', planId: '1', used: 3, limit: 1, expires: '2026-11-02', value: 50_000, status: 'expired' },
  { key: 'LIC-KASI-4W8L-55RV', account: 'CV Beloved Store', role: 'Pemilik', customer: 'CV Beloved Store', customerId: 'CUS-2488', email: 'owner@belovedstore.id', planId: '1', used: 1, limit: 1, expires: '2026-09-25', value: 50_000, status: 'suspended' },
  { key: 'LIC-KASI-6T9N-02KP', account: 'Koperasi Nusantara', role: 'Pemilik', customer: 'Koperasi Nusantara', customerId: 'CUS-2489', email: 'owner@koperasi.id', planId: '12', used: 10, limit: 10, expires: '2027-10-12', value: 480_000, status: 'active' },
]

export const initialLicenses = licenseSeeds.map((row): License => ({ ...row, statusLabel: statuses[row.status] }))

export type Device = { id: number; key: string; os: string; browser: string; ip: string; region: string; last: string; state: 'active' | 'revoked' | 'blacklist' }
export const initialDevices: Device[] = [
  { id: 1, key: initialLicenses[0].key, os: 'macOS 15.2', browser: 'Chrome 131', ip: '192.0.2.52', region: 'Jakarta', last: '2 menit lalu', state: 'active' },
  { id: 2, key: initialLicenses[3].key, os: 'Windows 11', browser: 'Edge 131', ip: '198.51.100.19', region: 'Bandung', last: '18 menit lalu', state: 'active' },
  { id: 3, key: initialLicenses[4].key, os: 'Android 15', browser: 'Chrome Mobile', ip: '203.0.113.84', region: 'Surabaya', last: '1 jam lalu', state: 'active' },
  { id: 4, key: initialLicenses[7].key, os: 'iOS 18.2', browser: 'Safari', ip: '192.0.2.11', region: 'Semarang', last: '3 jam lalu', state: 'active' },
  { id: 5, key: initialLicenses[8].key, os: 'Windows 10', browser: 'Firefox 133', ip: '198.51.100.87', region: 'Medan', last: '6 jam lalu', state: 'active' },
  { id: 6, key: initialLicenses[10].key, os: 'Ubuntu 24.04', browser: 'Chrome 131', ip: '203.0.113.56', region: 'Jakarta', last: '9 jam lalu', state: 'active' },
  { id: 7, key: initialLicenses[9].key, os: 'macOS 14.6', browser: 'Safari 18', ip: '192.0.2.20', region: 'Yogyakarta', last: '1 hari lalu', state: 'blacklist' },
]

export type Invoice = { id: string; key: string; period: string; amount: number; method: string; paid: string }
export const initialInvoices: Invoice[] = [
  { id: 'INV-202612-000125-Q9M', key: initialLicenses[2].key, period: 'Des 2026', amount: 50_000, method: 'Xendit Invoice', paid: '' },
  { id: 'INV-202612-000124-K2D', key: initialLicenses[1].key, period: 'Des 2026', amount: 50_000, method: 'Xendit QRIS', paid: '02 Des 2026' },
  { id: 'INV-202612-000123-A7F', key: initialLicenses[0].key, period: 'Des 2026', amount: 270_000, method: 'Xendit VA', paid: '01 Des 2026' },
  { id: 'INV-202606-000098-B4X', key: initialLicenses[0].key, period: 'Jun 2026', amount: 270_000, method: 'Transfer manual', paid: '12 Jun 2026' },
]

export const dateLabel = (date: string) => date
  ? new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' }).format(new Date(date))
  : '—'

export function dateTimeLabel(value: string | null) {
  if (!value) return '—'
  const date = value.slice(0, 10)
  if (Number.isNaN(Date.parse(date))) return value
  const time = value.slice(11, 16)
  return time ? dateLabel(date) + ', ' + time : dateLabel(date)
}

export function exportCsv(name: string, rows: (string | number)[][]) {
  const csv = rows.map((row) => row.map((cell) => {
    const value = String(cell)
    const escaped = typeof cell === 'string' && /^[\s]*(?:[=+@-]|[\t\r\n])/.test(value) ? `'${value}` : value
    return `"${escaped.replaceAll('"', '""')}"`
  }).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${name}.csv`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
