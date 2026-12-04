import type { IconName } from './components/admin/Icon'
import { paths, type MenuPath } from './routes'

export const navigation: { title: string; items: { path?: MenuPath; label: string; icon: IconName }[] }[] = [
  { title: 'Utama', items: [
    { path: paths.dashboard, label: 'Dashboard', icon: 'dashboard' },
    { path: paths.licenses, label: 'Lisensi', icon: 'key' },
    { path: paths.customers, label: 'Pelanggan', icon: 'users' },
  ] },
  { title: 'Katalog', items: [
    { path: paths.products, label: 'Produk & Paket', icon: 'box' },
    { path: paths.devices, label: 'Aktivasi', icon: 'device' },
  ] },
  { title: 'Sistem', items: [
    { label: 'Laporan', icon: 'trend' },
    { label: 'Pengaturan', icon: 'settings' },
  ] },
]
