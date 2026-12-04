import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { dateLabel, exportCsv, money, rupiah } from '../data'
import { licenseBucket, matchesLicense, statusFilters } from '../licenses'
import { useAdminOutlet } from '../state/admin-outlet'
import { adminRouteIds, paths } from '../routes'
import type { LicenseSearch } from '../state/route-search'
import { Account, Badge, EmptyRow, Icon, LicenseDate, PageHeading, Quota, SearchInput, Select, Table } from '../components/admin'
import { FilterContent, FilterField, FilterTrigger } from '../components/admin/Filter'
import { useFilterDisclosure } from '../components/admin/use-filter-disclosure'

export default function LicensesPage() {
  const { data: { licenses, plans }, openPanel } = useAdminOutlet()
  const search = useSearch({ from: adminRouteIds.licenses })
  const navigate = useNavigate({ from: paths.licenses })
  const disclosure = useFilterDisclosure()
  const { id } = disclosure
  const status = search.status ?? 'all'
  const filters = { query: search.q ?? '', plan: search.plan ?? '', date: search.date ?? '' }
  const dateValue = filters.date && !Number.isNaN(Date.parse(filters.date)) ? dateLabel(filters.date) : filters.date
  const page = search.page ?? 1
  const issue = () => openPanel({ type: 'issue' })
  const openLicense = (key: string) => openPanel({ type: 'license', key })
  const pageSize = 8
  const order = ['expiring', 'pending', 'active', 'trial', 'expired', 'suspended', 'revoked']
  const filtered = licenses.filter((row) => (status === 'all' || licenseBucket(row) === status) &&
    matchesLicense(row, filters.query) && (!filters.plan || row.planId === filters.plan) &&
    (!filters.date || (row.status !== 'pending' && row.expires === filters.date)))
    .sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status) || (a.status === 'expiring' ? a.expires.localeCompare(b.expires) : 0))
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pages)
  const start = (current - 1) * pageSize

  function updateSearch(changes: LicenseSearch, replace = false) {
    if (Object.keys(changes).some((key) => search[key as keyof LicenseSearch] !== changes[key as keyof LicenseSearch])) {
      void navigate({ search: (previous) => ({ ...previous, ...changes }), replace, resetScroll: false })
    }
  }

  function setPage(value: number) {
    updateSearch({ page: value === 1 ? undefined : value })
  }
  function download() {
    exportCsv('lisensi-licensehub', [
      ['Akun', 'Peran', 'Pelanggan', 'Kode lisensi', 'Paket', 'Perangkat', 'Berlaku sampai', 'Nilai', 'Status'],
      ...filtered.map((row) => [row.account, row.role, row.customer, row.key, plans.find((plan) => plan.id === row.planId)?.name || '', row.used + '/' + row.limit, row.status === 'pending' ? '' : row.expires, row.value, row.statusLabel]),
    ])
  }

  return <>
    <PageHeading title="Lisensi" subtitle="Kelola seluruh lisensi yang pernah diterbitkan ke pelanggan">
      <FilterTrigger {...disclosure} />
      <button className="button secondary-button" onClick={download}><Icon name="download" />Export CSV</button>
      <button className="button primary" onClick={issue}><Icon name="plus" />Terbitkan Lisensi</button>
    </PageHeading>
    <FilterContent id={id} open={disclosure.open} pills={[
      { key: 'q', label: 'Pencarian', value: filters.query.trim(), onRemove: () => updateSearch({ q: undefined, page: undefined }) },
      { key: 'plan', label: 'Paket', value: plans.find((plan) => plan.id === filters.plan)?.name ?? filters.plan, onRemove: () => updateSearch({ plan: undefined, page: undefined }) },
      { key: 'status', label: 'Status', value: status === 'all' ? '' : statusFilters.find(([key]) => key === status)?.[1] ?? status, onRemove: () => updateSearch({ status: undefined, page: undefined }) },
      { key: 'date', label: 'Berlaku sampai', value: dateValue, onRemove: () => updateSearch({ date: undefined, page: undefined }) },
    ]}>
      <FilterField id={id + '-query'} label="Cari lisensi">
        <SearchInput id={id + '-query'} placeholder="Kode atau pelanggan" value={filters.query}
          onChange={(event) => updateSearch({ q: event.target.value || undefined, page: undefined }, true)} />
      </FilterField>
      <FilterField id={id + '-plan'} label="Paket">
        <Select id={id + '-plan'} value={filters.plan} onChange={(event) => updateSearch({ plan: event.target.value || undefined, page: undefined })}>
          <option value="">Semua paket</option>{plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}
        </Select>
      </FilterField>
      <FilterField id={id + '-status'} label="Status">
        <Select id={id + '-status'} value={status} onChange={(event) => {
          const status = statusFilters.find(([key]) => key !== 'all' && key === event.target.value)?.[0]
          updateSearch({ status: status === 'all' ? undefined : status, page: undefined })
        }}>
          {statusFilters.map(([key, label]) => <option key={key} value={key}>
            {key === 'all' ? 'Semua status' : label} ({rupiah.format(key === 'all' ? licenses.length : licenses.filter((row) => licenseBucket(row) === key).length)})
          </option>)}
        </Select>
      </FilterField>
      <FilterField id={id + '-date'} label="Berlaku sampai">
        <input id={id + '-date'} className="filter-date" type="date" value={filters.date}
          onChange={(event) => updateSearch({ date: event.target.value || undefined, page: undefined })} />
      </FilterField>
    </FilterContent>
    <Table columns={['Akun', 'Kode Lisensi', 'Paket', 'Device', 'Berlaku Sampai', 'Nilai', 'Status', '']}
      footer={<><span>{filtered.length ? 'Menampilkan ' + (start + 1) + '–' + Math.min(start + pageSize, filtered.length) + ' dari ' + rupiah.format(filtered.length) + ' lisensi' : '0 lisensi'}</span>
        <nav className="pagination" aria-label="Halaman lisensi">
          <button className="icon-button" aria-label="Halaman sebelumnya" disabled={current === 1} onClick={() => setPage(current - 1)}><Icon name="left" size={14} /></button>
          {Array.from({ length: pages }, (_, index) => index + 1).map((index) => <button key={index} className={'icon-button ' + (current === index ? 'primary' : '')} aria-current={current === index ? 'page' : undefined} onClick={() => setPage(index)}>{index}</button>)}
          <button className="icon-button" aria-label="Halaman berikutnya" disabled={current === pages} onClick={() => setPage(current + 1)}><Icon name="right" size={14} /></button>
        </nav></>}>
      {filtered.slice(start, start + pageSize).map((row) => <tr key={row.key}>
        <td><Link className="account-button" to={paths.customerDetail} params={{ id: row.customerId }}><Account license={row} /></Link></td>
        <td><button className="text-button mono" onClick={() => openLicense(row.key)}>{row.key}</button></td>
        <td>{plans.find((plan) => plan.id === row.planId)?.name || '—'}</td><td><Quota used={row.used} limit={row.limit} /></td><td><LicenseDate license={row} /></td>
        <td className={'numeric ' + (row.status === 'pending' ? 'secondary' : 'strong')}>{money(row.value)}</td><td><Badge status={row.status} label={row.statusLabel} /></td>
        <td><button className="icon-button" aria-label={'Detail ' + row.key} onClick={() => openLicense(row.key)}><Icon name="more" size={16} /></button></td>
      </tr>)}
      {filtered.length === 0 && <EmptyRow columns={8} />}
    </Table>
  </>
}
