import { compactMoney, money, rupiah } from '../data'
import { Icon, PageHeading, Table } from '../components/admin'
import { useAdminOutlet } from '../state/admin-outlet'

export default function ProductsPage() {
  const { data: { plans }, openPanel } = useAdminOutlet()
  const edit = (id?: string) => openPanel({ type: 'plan', key: id })
  const sorted = [...plans].sort((a, b) => a.order - b.order)
  return <>
    <PageHeading title="Produk & Paket" subtitle="Atur paket, harga per akun, dan batas perangkat"><button className="button primary" onClick={() => edit()}><Icon name="plus" />Tambah Paket</button></PageHeading>
    <div className="plans-grid">{sorted.map((plan) => <section className={'card plan ' + (plan.badge === 'Paling Hemat' ? 'featured' : '')} key={plan.id}>
      <div className="plan-heading"><div><h2>{plan.name}</h2><div className="muted">{plan.devices} perangkat · <span className="mono">{plan.code}</span></div></div>{plan.badge && <span className="badge badge-info">{plan.badge}</span>}{!plan.enabled && <span className="badge badge-suspended">Nonaktif</span>}</div>
      <div className="plan-price"><strong>{money(plan.price)}</strong><span className="muted">/ akun / {plan.months} bulan</span></div>
      {plan.months > 1 && <div className="secondary">≈ {money(plan.perMonth)}/bln</div>}
      <ul className="features">{plan.features.map((feature, index) => <li key={index}><Icon name="check" size={16} />{feature}</li>)}</ul>
      <div className="plan-stats"><div><div className="muted">Lisensi terjual</div><strong>{rupiah.format(plan.sold)}</strong></div><div><div className="muted">Kontribusi MRR</div><strong>{compactMoney(plan.mrr)}</strong></div></div>
      <button className="button secondary-button" onClick={() => edit(plan.id)}>Ubah Paket</button>
    </section>)}</div>
    <Table columns={['Fitur', ...sorted.map((plan) => plan.name)]}>
      <tr><td>Durasi</td>{sorted.map((plan) => <td key={plan.id}>{plan.months} bulan</td>)}</tr>
      <tr><td>Akun</td>{sorted.map((plan) => <td key={plan.id}>{plan.users}</td>)}</tr>
      <tr><td>Perangkat</td>{sorted.map((plan) => <td key={plan.id}>{plan.devices}</td>)}</tr>
      <tr><td>Harga per akun</td>{sorted.map((plan) => <td key={plan.id}>{money(plan.price)}</td>)}</tr>
      <tr><td>Setara per bulan</td>{sorted.map((plan) => <td key={plan.id}>{money(plan.perMonth)}</td>)}</tr>
    </Table>
  </>
}
