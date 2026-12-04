import { money, rupiah } from '../../data'
import type { PlanDistributionEntry } from '../../state/dashboard-api'
import { PlanDonutChart } from './PlanDonutChart'

const colors = ['#3b82f6', '#1e40af', '#d97706', '#059669', '#0284c7']

export function PlanDistribution({ plans, averageValue }: { plans: PlanDistributionEntry[]; averageValue: number | null }) {
  const distribution = plans.map((plan, index) => ({
    key: plan.plan_id, name: plan.plan, value: plan.total, fill: colors[index % colors.length],
  }))

  return <section className="card distribution">
    <h2>Distribusi Paket</h2>
    <div className="distribution-body">
      <PlanDonutChart slices={distribution} />
      {averageValue !== null && <p className="distribution-average muted">Rata-rata nilai lisensi <strong>{money(averageValue)} / bulan</strong></p>}
    </div>
    {distribution.length ? <ul className="legend" aria-label="Jumlah lisensi per paket">
      {distribution.map(({ key, name, value, fill }) => <li key={key}>
        <span className="legend-dot" style={{ background: fill }} aria-hidden="true" /><span>{name}</span><strong>{rupiah.format(value)}</strong>
      </li>)}
    </ul> : <p className="muted">Belum ada data paket.</p>}
  </section>
}
