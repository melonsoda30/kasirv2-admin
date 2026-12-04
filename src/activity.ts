import type { IconName } from './components/admin/Icon'

export type ActivityItem = { icon: IconName; tone: string; title: string; detail: string; time: string }
export const activity: ActivityItem[] = [
  { icon: 'card', tone: 'green', title: 'Pembayaran diterima', detail: 'PT Sinar Abadi membayar tagihan sebesar Rp 270.000.', time: '5 menit lalu' },
  { icon: 'key', tone: 'blue', title: 'Lisensi baru diaktifkan', detail: 'Lisensi LIC-KASI-7K2M-9QX4 kini aktif untuk akun Budi Santoso.', time: '38 menit lalu' },
  { icon: 'refresh', tone: 'amber', title: 'Paket diubah', detail: 'CV Karya Mandiri beralih dari paket Pro ke Enterprise.', time: '2 jam lalu' },
  { icon: 'ban', tone: 'red', title: 'Aktivasi ditolak', detail: 'Lisensi telah dipakai di 3 perangkat, sedangkan paket hanya mengizinkan 1.', time: '4 jam lalu' },
]
