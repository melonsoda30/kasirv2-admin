export const paths = {
  login: '/login',
  dashboard: '/dashboard',
  licenses: '/lisensi',
  customers: '/pelanggan',
  customerDetail: '/pelanggan/$id',
  products: '/produk',
  devices: '/aktivasi',
} as const

export type MenuPath = Exclude<(typeof paths)[keyof typeof paths], typeof paths.customerDetail | typeof paths.login>

export const adminRouteId = '_admin'
export const adminRouteIds = {
  layout: '/_admin',
  licenses: '/_admin/lisensi',
  customers: '/_admin/pelanggan',
  customerDetail: '/_admin/pelanggan/$id',
} as const
