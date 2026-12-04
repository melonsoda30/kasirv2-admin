import { useState } from 'react'
import { exportCsv, rupiah, statuses, type Device, type License } from '../data'
import { Badge, EmptyRow, Icon, PageHeading, Quota, SearchInput, Select, Table } from '../components/admin'
import { useAdminOutlet } from '../state/admin-outlet'
import { FilterContent, FilterField, FilterTrigger } from '../components/admin/Filter'
import { useFilterDisclosure } from '../components/admin/use-filter-disclosure'

const deviceFilters = [['all', 'Semua device'], ['active', 'Aktif'], ['over_limit', 'Melebihi batas'], ['blacklist', 'Diblokir'], ['revoked', 'Dicabut']] as const
type DeviceFilter = (typeof deviceFilters)[number][0]

export default function DevicesPage() {
  const { data: { devices, licenses }, openPanel } = useAdminOutlet()
  const openLicense = (key: string) => openPanel({ type: 'license', key })
  const deviceAction = (type: 'reset' | 'blacklist', deviceId?: number) => openPanel({ type, deviceId })
  const [status, setStatus] = useState<DeviceFilter>('all')
  const [filters, setFilters] = useState({ query: '', platform: '', region: '' })
  const disclosure = useFilterDisclosure()
  const { id } = disclosure
  const query = filters.query.trim().toLowerCase()
  const updateFilter = (key: keyof typeof filters, value: string) => setFilters((previous) => ({ ...previous, [key]: value }))
  const byKey = new Map(licenses.map((license) => [license.key, license]))
  const rows = devices.flatMap((device) => {
    const license = byKey.get(device.key)
    return license ? [{ device, license }] : []
  })
  const isOver = (license: License) => license.used > license.limit
  const over = licenses.filter(isOver).length
  const used = licenses.reduce((sum, row) => sum + row.used, 0)
  const limit = licenses.reduce((sum, row) => sum + row.limit, 0)
  const blocked = devices.filter((row) => row.state === 'blacklist').length
  const matchesStatus = (device: Device, license: License, filter: DeviceFilter) => filter === 'all' || (filter === 'over_limit' ? isOver(license) : device.state === filter)
  const getPlatform = (os: string) => os.split(' ')[0]
  const platforms = [...new Set(devices.map((row) => getPlatform(row.os)))].sort()
  const regions = [...new Set(devices.map((row) => row.region))].sort()
  const filtered = rows.filter(({ device, license }) => matchesStatus(device, license, status) &&
    (!filters.platform || getPlatform(device.os) === filters.platform) && (!filters.region || device.region === filters.region) &&
    [device.key, device.os, device.browser, device.ip, device.region].some((value) => value.toLowerCase().includes(query)))
  const statusOf = ({ device, license }: (typeof rows)[number]) => device.state === 'active'
    ? { status: license.status, label: license.statusLabel }
    : { status: 'revoked' as const, label: device.state === 'blacklist' ? 'Diblokir' : statuses.revoked }

  return <>
    <PageHeading title="Aktivasi & Perangkat" subtitle="Pantau perangkat yang memakai lisensi dan tangani penyalahgunaan">
      <FilterTrigger {...disclosure} />
      <button className="button secondary-button" onClick={() => exportCsv('aktivasi-licensehub', [
        ['Kode Lisensi', 'OS', 'Browser', 'IP', 'Region', 'Terakhir Aktif', 'Status'],
        ...filtered.map((row) => [row.device.key, row.device.os, row.device.browser, row.device.ip, row.device.region, row.device.last, statusOf(row).label]),
      ])}><Icon name="download" />Export</button>
      <button className="button" disabled={!used} onClick={() => deviceAction('reset')}><Icon name="refresh" />Reset Semua</button>
    </PageHeading>
    <div className="stats-grid device-stats">{[
      ['Total perangkat aktif', rupiah.format(used), 'Kuota dari semua lisensi'],
      ['Kuota terpakai', (limit ? Math.round(used / limit * 100) : 0) + '%', rupiah.format(used) + ' dari ' + rupiah.format(limit) + ' slot'],
      ['Melebihi batas', over, over ? 'Perlu tindakan' : 'Dalam batas kuota'],
      ['Diblokir', blocked, 'Blacklist aktif'],
    ].map(([label, value, detail]) => <section key={label} className="card"><div className="muted">{label}</div><strong>{value}</strong><div className="muted">{detail}</div></section>)}</div>
    <FilterContent id={id} open={disclosure.open} pills={[
      { key: 'q', label: 'Pencarian', value: filters.query.trim(), onRemove: () => updateFilter('query', '') },
      { key: 'platform', label: 'Platform', value: filters.platform, onRemove: () => updateFilter('platform', '') },
      { key: 'region', label: 'Region', value: filters.region, onRemove: () => updateFilter('region', '') },
      { key: 'status', label: 'Status', value: status === 'all' ? '' : deviceFilters.find(([key]) => key === status)?.[1] ?? status, onRemove: () => setStatus('all') },
    ]}>
      <FilterField id={id + '-query'} label="Cari perangkat">
        <SearchInput id={id + '-query'} placeholder="Kode, perangkat, atau IP" value={filters.query}
          onChange={(event) => updateFilter('query', event.target.value)} />
      </FilterField>
      <FilterField id={id + '-platform'} label="Platform">
        <Select id={id + '-platform'} value={filters.platform} onChange={(event) => updateFilter('platform', event.target.value)}>
          <option value="">Semua platform</option>{platforms.map((item) => <option key={item}>{item}</option>)}
        </Select>
      </FilterField>
      <FilterField id={id + '-region'} label="Region">
        <Select id={id + '-region'} value={filters.region} onChange={(event) => updateFilter('region', event.target.value)}>
          <option value="">Semua region</option>{regions.map((item) => <option key={item}>{item}</option>)}
        </Select>
      </FilterField>
      <FilterField id={id + '-status'} label="Status">
        <Select id={id + '-status'} value={status} onChange={(event) => {
          setStatus(deviceFilters.find(([key]) => key === event.target.value)?.[0] ?? 'all')
        }}>
          {deviceFilters.map(([key, label]) => <option key={key} value={key}>
            {label} ({rows.filter(({ device, license }) => matchesStatus(device, license, key)).length})
          </option>)}
        </Select>
      </FilterField>
    </FilterContent>
    <Table columns={['Kode Lisensi', 'Perangkat', 'Sistem Operasi', 'Browser', 'IP / Region', 'Terakhir Aktif', 'Status', '']}
      footer={<span>Menampilkan {filtered.length} dari {devices.length} perangkat</span>}>
      {filtered.map((row) => <tr key={row.device.id}>
        <td><button className="text-button mono" onClick={() => openLicense(row.device.key)}>{row.device.key}</button></td>
        <td><Quota used={row.license.used} limit={row.license.limit} bar /></td>
        <td>{row.device.os}</td><td>{row.device.browser}</td><td>{row.device.ip} · {row.device.region}</td><td>{row.device.last}</td><td><Badge {...statusOf(row)} /></td>
        <td><div className="row-actions">
          {row.device.state === 'active' && <button className="icon-button" aria-label={'Reset ' + row.device.os} title="Reset perangkat" onClick={() => deviceAction('reset', row.device.id)}><Icon name="refresh" size={16} /></button>}
          {row.device.state !== 'blacklist' && <button className="icon-button" aria-label={'Blacklist ' + row.device.os} title="Blacklist perangkat (owner)" onClick={() => deviceAction('blacklist', row.device.id)}><Icon name="ban" size={16} /></button>}
        </div></td>
      </tr>)}
      {filtered.length === 0 && <EmptyRow columns={8} />}
    </Table>
    {over > 0 && <div className="notice device-notice"><span className="notice-icon"><Icon name="shield" /></span><div><div className="notice-title">{over} lisensi melebihi batas perangkat</div><div className="notice-description">Tinjau kuota dan reset perangkat lama bila diperlukan.</div></div><button className="button secondary-button" onClick={() => setStatus('over_limit')}>Tinjau Perangkat</button></div>}
  </>
}
