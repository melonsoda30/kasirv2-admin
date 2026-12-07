import { Ban, CreditCard, KeyRound, RefreshCw, type LucideIcon } from 'lucide-react'

export type ActivityItem = { icon: LucideIcon; title: string; detail: string; time: string }
export const activity: ActivityItem[] = [
  { icon: CreditCard, title: 'Pembayaran diterima', detail: 'PT Sinar Abadi membayar tagihan sebesar Rp 270.000.', time: '5 menit lalu' },
  { icon: KeyRound, title: 'Lisensi baru diaktifkan', detail: 'Lisensi LIC-KASI-7K2M-9QX4 kini aktif untuk akun Budi Santoso.', time: '38 menit lalu' },
  { icon: RefreshCw, title: 'Paket diubah', detail: 'CV Karya Mandiri beralih dari paket Pro ke Enterprise.', time: '2 jam lalu' },
  { icon: Ban, title: 'Aktivasi ditolak', detail: 'Lisensi telah dipakai di 3 perangkat, sedangkan paket hanya mengizinkan 1.', time: '4 jam lalu' },
]
