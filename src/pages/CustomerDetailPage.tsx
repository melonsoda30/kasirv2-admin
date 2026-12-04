import { Link, useLocation, useParams, useRouter } from '@tanstack/react-router'
import { dateLabel, money, statuses } from '../data'
import { customerList, isActiveAccount } from '../customers'
import { adminRouteIds, paths } from '../routes'
import type { ActivityItem } from '../activity'
import { Account, Badge, EmptyRow, Icon, LicenseDate, Quota, Table, Timeline } from '../components/admin'
import { useAdminOutlet } from '../state/admin-outlet'

const firstCustomer = 'CUS-2481'
const customerActivity: ActivityItem[] = [
  { icon: 'card', tone: 'green', title: 'Pembayaran diterima', detail: 'Paket 6 Bulan — Rp 270.000', time: '2 hari lalu' },
  { icon: 'key', tone: 'blue', title: 'Lisensi diperpanjang', detail: 'LIC-KASI-8F3K-92XM → 12 Jun 2027', time: '2 hari lalu' },
  { icon: 'device', tone: 'blue', title: 'Perangkat baru diaktifkan', detail: 'macOS — Jakarta, ID', time: '1 bulan lalu' },
  { icon: 'refresh', tone: 'amber', title: 'Paket diubah', detail: '1 Bulan → 6 Bulan', time: '2 bulan lalu' },
]

type CustomerAction = 'issue' | 'renew' | 'change' | 'suspend' | 'invoice' | 'payment'

export default function CustomerDetailPage() {
  const { id } = useParams({ from: adminRouteIds.customerDetail })
  const { state } = useLocation()
  const router = useRouter()
  const { data: { licenses, plans, invoices }, openPanel, copy } = useAdminOutlet()
  const openLicense = (key: string) => openPanel({ type: 'license', key })
  const action = (type: CustomerAction, key?: string) => openPanel({ type, key, customerId: id })
  function back() {
    if (state.fromCustomerList && router.history.canGoBack()) router.history.back()
    else void router.navigate({ to: paths.customers })
  }
  const customer = customerList(licenses).find((row) => row.customerId === id)
  const all = licenses.filter((row) => row.customerId === id)
  const accounts = all.filter((row) => row.status !== 'revoked').sort((a, b) => Number(b.role === 'Pemilik') - Number(a.role === 'Pemilik'))
  const history = invoices.filter((invoice) => all.some((row) => row.key === invoice.key))
  const pendingInvoices = history.filter((invoice) => !invoice.paid)
  const accountPending = accounts.filter((row) => row.status === 'pending')
  const pendingTotal = pendingInvoices.reduce((sum, invoice) => sum + invoice.amount, 0)
  const paid = history.filter((invoice) => invoice.paid)
  const active = accounts.filter(isActiveAccount).length
  const primaryPlan = plans.find((plan) => plan.id === customer?.planId)
  const timeline = id === firstCustomer ? customerActivity : []

  if (!customer) return <section className="card empty"><Icon name="users" size={24} /><h1>Pelanggan tidak ditemukan</h1><button className="button primary" onClick={back}>Daftar Pelanggan</button></section>

  const email = id === firstCustomer ? 'billing@sinarabadi.co.id' : customer.email
  const profile = id === firstCustomer
    ? [['Nama PIC', 'Andi Saputra'], ['Telepon', '+62 812-3884-1190'], ['NPWP', '01.234.567.8-901.000'], ['Alamat', 'Jl. Sudirman No. 45, Jakarta']]
    : [['Nama PIC', '—'], ['Telepon', '—'], ['NPWP', '—'], ['Alamat', '—']]
  const initials = customer.customer.split(' ').filter((word) => !['PT', 'CV'].includes(word)).slice(0, 2).map((word) => word[0]).join('')

  return <>
    <button className="back-link" onClick={back}><Icon name="left" size={15} />Kembali ke daftar pelanggan</button>
    <section className="card customer-profile"><div className="profile-identity"><span className="profile-avatar">{initials}</span><div>
      <div className="identity-heading"><h1>{customer.customer}</h1><Badge status={customer.status} label={customer.statusLabel} /></div>
      <div className="identity-meta"><span>{email}</span>{id === firstCustomer && <span className="muted">Pelanggan sejak 14 Mar 2024</span>}<span className="mono muted">ID: {id}</span></div>
    </div></div><div className="actions">
      <button className="button primary" onClick={() => action('renew', customer.key)}><Icon name="clock" />Perpanjang</button>
      <button className="button secondary-button" onClick={() => action('change', customer.key)}><Icon name="box" />Ubah Paket</button>
      <button className="button danger-button" disabled={accounts.every((row) => row.status === 'suspended')} onClick={() => action('suspend')}><Icon name="ban" />Nonaktifkan</button>
    </div></section>

    <nav className="chips customer-tabs" aria-label="Bagian detail pelanggan">
      <Link to={paths.customerDetail} params={{ id }} hash="akun" replace state={state}>Lisensi <span>{accounts.length}</span></Link>
      <Link to={paths.customerDetail} params={{ id }} hash="tagihan" replace state={state}>Pembayaran <span>{history.length}</span></Link>
      <Link to={paths.customerDetail} params={{ id }} hash="aktivitas-pelanggan" replace state={state}>Aktivitas <span>{timeline.length}</span></Link>
    </nav>

    <div className="customer-grid">
      <section className="card customer-info"><h2>Informasi Pelanggan</h2>
        <dl>{[['Nama Perusahaan', customer.customer], ['Email', email], ...profile].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <h2>Ringkasan</h2><div className="customer-summary">
          <div><span className="muted">Total dibayar</span><strong>{money(paid.reduce((total, invoice) => total + invoice.amount, 0))}</strong><small>{paid.length} pembayaran</small></div>
          <div><span className="muted">Lisensi aktif</span><strong>{active}</strong><small>dari {accounts.length} akun</small></div>
        </div><dl><div><dt>Paket saat ini</dt><dd>{primaryPlan?.name || '—'}</dd></div><div><dt>Masa aktif</dt><dd>{dateLabel(customer.expires)}</dd></div></dl>
      </section>
      <div className="customer-main">
        <section className="card flush" id="akun"><div className="card-heading"><div><h2>Akun dalam Toko</h2><p className="muted">Akun kasir baru aktif setelah tagihannya lunas</p></div>
          <button className="button secondary-button" onClick={() => action('issue')}><Icon name="plus" />Terbitkan</button></div>
          <Table columns={['Akun', 'Kode Lisensi', 'Device', 'Berlaku Sampai', 'Status']}
            footer={<><span>{accounts.length} akun · {active} aktif · {accountPending.length} menunggu bayar{pendingTotal ? ' · ' + money(pendingTotal) : ''}</span>
              {pendingInvoices.length > 0 && <button className="button secondary-button" onClick={() => action('payment', pendingInvoices[0].id)}><Icon name="card" />Lihat instruksi bayar</button>}</>}>
            {accounts.map((row) => <tr key={row.key}>
              <td><Account license={row} email /></td>
              <td><div className="inline"><button className="text-button mono" onClick={() => openLicense(row.key)}>{row.key}</button><button className="plain-icon" aria-label={'Salin ' + row.key} onClick={() => copy(row.key)}><Icon name="copy" size={14} /></button></div></td>
              <td><Quota used={row.used} limit={row.limit} bar /></td><td><LicenseDate license={row} /></td>
              <td><Badge status={row.status} label={row.statusLabel} />{row.status === 'pending' && pendingInvoices.some((invoice) => invoice.key === row.key) && <div><button className="text-button" onClick={() => action('payment', pendingInvoices.find((invoice) => invoice.key === row.key)?.id)}>Lihat tagihan</button></div>}</td>
            </tr>)}
            {!accounts.length && <EmptyRow columns={5}>Belum ada akun aktif.</EmptyRow>}
          </Table>
        </section>
        <section className="card customer-activity" id="aktivitas-pelanggan"><h2>Riwayat Aktivitas</h2>{timeline.length ? <Timeline items={timeline} /> : <p className="muted">Belum ada aktivitas.</p>}</section>
      </div>
    </div>

    <section className="card flush billing-card" id="tagihan">
      <div className="card-heading"><div><h2>Riwayat Tagihan</h2><p className="muted">Tagihan akun baru dan perpanjangan lisensi</p></div><div className="actions">
        {pendingInvoices.length > 0 && <span className="badge badge-expiring">{pendingInvoices.length} menunggu bayar</span>}
        <button className="button secondary-button" onClick={() => action('invoice', customer.key)}><Icon name="plus" />Terbitkan Tagihan</button>
      </div></div>
      <Table columns={['No. Invoice', 'Akun', 'Periode', 'Nominal', 'Metode', 'Status', 'Tanggal Bayar', 'Aksi']}>
        {history.map((invoice) => { const row = all.find((license) => license.key === invoice.key)
          return <tr key={invoice.id}>
            <td><button className="text-button mono" onClick={() => action('payment', invoice.id)}>{invoice.id}</button></td><td>{row?.account} · {row?.role}</td><td>{invoice.period}</td>
            <td className="numeric strong">{money(invoice.amount)}</td><td>{invoice.method}</td><td><Badge status={invoice.paid ? 'active' : 'pending'} label={invoice.paid ? 'Lunas' : statuses.pending} /></td><td>{invoice.paid || '—'}</td>
            <td>{invoice.paid ? '—' : <button className="text-button" onClick={() => action('payment', invoice.id)}>Lihat tagihan</button>}</td>
          </tr>
        })}
        {!history.length && <EmptyRow columns={8}>Belum ada tagihan.</EmptyRow>}
      </Table>
    </section>
  </>
}
