import { CreditCard, KeyRound, LayoutDashboard, Package, Shield, TrendingUp, Users, type LucideIcon } from 'lucide-react'
import { paths, type MenuPath } from './routes'

export const navigation: { title: string; items: { path?: MenuPath; label: string; icon: LucideIcon; ownerOnly?: boolean }[] }[] = [
  { title: 'Utama', items: [
    { path: paths.dashboard, label: 'Dashboard', icon: LayoutDashboard },
    { path: paths.licenses, label: 'Lisensi', icon: KeyRound },
    { path: paths.payments, label: 'Pembayaran', icon: CreditCard },
    { path: paths.customers, label: 'Pelanggan', icon: Users },
  ] },
  { title: 'Katalog', items: [
    { path: paths.products, label: 'Produk & Paket', icon: Package },
  ] },
  { title: 'Sistem', items: [
    { label: 'Laporan', icon: TrendingUp },
    { path: paths.admins, label: 'Admin', icon: Shield, ownerOnly: true },
  ] },
]
