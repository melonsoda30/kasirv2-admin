import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'
import { ActivityList } from '../components/admin/ActivityList'
import { IssueDashboardLicense, RenewDashboardLicense } from '../components/admin/DashboardLicenseDrawer'
import { ExpiringLicenses } from '../components/admin/ExpiringLicenses'
import { Icon, PageHeading, Select, type IconName } from '../components/admin'
import { PlanDistribution } from '../components/admin/PlanDistribution'
import { RevenueChart } from '../components/admin/RevenueChart'
import { compactMoney, rupiah } from '../data'
import { adminRouteIds, paths } from '../routes'
import { dashboardQuery, type DashboardActivity, type ExpiringLicense } from '../state/dashboard-api'
import { FilterContent, FilterField, FilterTrigger } from '../components/admin/Filter'
import { useFilterDisclosure } from '../components/admin/use-filter-disclosure'

const percent = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 })
const activityDate = new Intl.DateTimeFormat('id-ID', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
const kpiIcons: Record<string, IconName> = { mrr: 'trend', active_licenses: 'key', new_customers: 'users', churn: 'refresh', churn_rate: 'refresh' }
const adminRoute = getRouteApi(adminRouteIds.layout)
const defaultMonths = 12

function formatActivity(item: DashboardActivity) {
  const timestamp = item.created_at
  const date = new Date(timestamp.includes(' ') ? timestamp.replace(' ', 'T') + '+07:00' : timestamp)
  return {
    id: item.id,
    icon: item.type === 'payment_received' ? 'card' as const : 'clock' as const,
    tone: item.type === 'payment_received' ? 'green' : 'blue',
    title: item.title,
    detail: item.detail,
    time: Number.isNaN(date.getTime()) ? timestamp : activityDate.format(date),
  }
}

export default function DashboardPage() {
  const { admin } = adminRoute.useRouteContext()
  if (admin) return <LiveDashboard />

  return <>
    <PageHeading title="Ringkasan" subtitle="Panel admin dalam mode demo" />
    <div className="notice">
      <div>
        <div className="notice-title">Anda sedang mengakses panel tanpa sesi admin</div>
        <div className="notice-description">Masuk untuk memuat ringkasan dari server dan mengelola lisensi asli.</div>
      </div>
      <Link className="button" to={paths.login} search={{ redirect: paths.dashboard }}>Masuk</Link>
    </div>
  </>
}

function LiveDashboard() {
  const [months, setMonths] = useState(defaultMonths)
  const [panel, setPanel] = useState<'issue' | ExpiringLicense | null>(null)
  const disclosure = useFilterDisclosure()
  const { id } = disclosure
  const summary = useQuery(dashboardQuery(months))
  const data = summary.data
  const mrr = data?.kpi.find((item) => item.key === 'mrr')?.value
  const averageValue = data?.plan_total && mrr !== undefined ? mrr / data.plan_total : null

  return <>
    <PageHeading title="Ringkasan" subtitle={'Performa lisensi dan pendapatan ' + months + ' bulan terakhir'}>
      <FilterTrigger {...disclosure} />
      <button className="button primary" onClick={() => setPanel('issue')}><Icon name="plus" />Terbitkan Lisensi</button>
    </PageHeading>
    <FilterContent id={id} open={disclosure.open} pills={[
      { key: 'period', label: 'Periode', value: months === defaultMonths ? '' : months + ' bulan terakhir', onRemove: () => setMonths(defaultMonths) },
    ]}>
      <FilterField id={id + '-period'} label="Periode ringkasan">
        <Select id={id + '-period'} value={months} onChange={(event) => setMonths(Number(event.target.value))}>
          {[defaultMonths, 6, 3].map((value) => <option key={value} value={value}>{value} bulan terakhir</option>)}
        </Select>
      </FilterField>
    </FilterContent>

    {summary.isPending && <p className="muted" role="status">Memuat ringkasan…</p>}
    {summary.isError && <div className="notice" role="alert">
      <div><strong>Ringkasan gagal dimuat.</strong><p>{summary.error.message}</p></div>
      <button className="button" type="button" disabled={summary.isFetching} onClick={() => void summary.refetch()}>Coba lagi</button>
    </div>}

    {data && <>
      {data.status_summary.pending > 0 && <div className="notice">
        <span className="notice-icon"><Icon name="card" /></span>
        <div>
          <div className="notice-title">{rupiah.format(data.status_summary.pending)} akun menunggu pembayaran</div>
          <div className="notice-description">Akun sudah punya kode lisensi dan dapat dipakai setelah tagihan lunas.</div>
        </div>
      </div>}

      <div className="stats-grid">{data.kpi.map((item) => {
        const value = item.format === 'currency' ? compactMoney(item.value) :
          item.format === 'percent' ? percent.format(item.value) + '%' : rupiah.format(item.value)
        const delta = item.delta_pct === null ? null :
          (item.delta_dir === 'up' ? '+' : item.delta_dir === 'down' ? '−' : '') + percent.format(Math.abs(item.delta_pct)) + '%'
        return <section className="card kpi" key={item.key}>
          <div className="kpi-label"><span className="kpi-icon"><Icon name={kpiIcons[item.key] ?? 'trend'} /></span>{item.label}</div>
          <div className="kpi-values"><strong>{value}</strong>
            {delta !== null && <span className={'badge ' + (item.delta_positive ? 'badge-active' : 'badge-expired')}>{delta}</span>}
          </div>
        </section>
      })}</div>

      <div className="dashboard-grid">
        <section className="card revenue-card">
          <div className="card-heading"><div><h2>Grafik Pendapatan</h2><p className="muted">Total penerimaan lisensi berlangganan</p></div></div>
          {data.revenue_series.length ? <RevenueChart series={data.revenue_series} /> : <p className="muted">Belum ada data pendapatan.</p>}
        </section>

        <PlanDistribution plans={data.plan_distribution} averageValue={averageValue} />
        <ExpiringLicenses licenses={data.expiring} total={data.status_summary.expiring} onRenew={setPanel} />
        <section className="card activity-card">
          <h2>Aktivitas Terbaru</h2>
          {data.activity.length ? <ActivityList items={data.activity.map(formatActivity)} /> : <p className="muted">Belum ada aktivitas.</p>}
        </section>
      </div>
    </>}

    {panel === 'issue' ? <IssueDashboardLicense close={() => setPanel(null)} /> :
      panel && <RenewDashboardLicense license={panel} close={() => setPanel(null)} />}
  </>
}
