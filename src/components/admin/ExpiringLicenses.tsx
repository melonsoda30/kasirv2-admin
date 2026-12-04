import { dateLabel, rupiah } from '../../data'
import { useAdminOutlet } from '../../state/admin-outlet'
import type { ExpiringLicense } from '../../state/dashboard-api'
import { Badge } from './Badge'
import { Icon } from './Icon'
import { EmptyRow, Table } from './Table'

export function ExpiringLicenses({ licenses, total, onRenew }: {
  licenses: ExpiringLicense[]; total: number; onRenew: (license: ExpiringLicense) => void
}) {
  const { copy } = useAdminOutlet()
  return <section className="card flush expiring-card">
    <div className="card-heading">
      <div>
        <h2>Lisensi Segera Berakhir</h2>
        <p className="muted">{rupiah.format(total)} lisensi akan segera berakhir.</p>
      </div>
    </div>
    <Table columns={['Pelanggan', 'Paket', 'Berlaku Sampai', 'Aksi']}>
      {licenses.map((license) => <tr key={license.id}>
        <td><strong>{license.company_name}</strong><div className="mono muted">{license.license_key}</div></td>
        <td>{license.plan}</td>
        <td>
          <div className="expiring-license-date">
            <span>{dateLabel(license.expires_at)}</span>
            <Badge status="expiring" label={license.days_left === 0 ? 'Hari ini' : license.days_left + ' hari lagi'} />
          </div>
        </td>
        <td><div className="row-actions">
          <button type="button" className="button secondary-button renew-license-button" onClick={() => onRenew(license)}
            aria-label={'Perpanjang lisensi ' + license.company_name}>Perpanjang</button>
          <button type="button" className="icon-button" aria-label={'Salin kode lisensi ' + license.company_name}
            title="Salin kode lisensi" onClick={() => copy(license.license_key)}><Icon name="copy" size={16} /></button>
        </div></td>
      </tr>)}
      {licenses.length === 0 && <EmptyRow columns={4}>Tidak ada lisensi yang akan segera berakhir.</EmptyRow>}
    </Table>
  </section>
}
