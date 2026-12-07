import { Button } from "../components/ui/button";
import { Download, EllipsisVertical, Plus } from 'lucide-react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import type { ColumnDef } from '@tanstack/react-table'
import { dateLabel, exportCsv, money, rupiah, type License } from '../data'
import { licenseBucket, matchesLicense, statusFilters } from '../licenses'
import { useAdminOutlet } from '../state/admin-outlet'
import { adminRouteIds, paths } from '../routes'
import type { LicenseSearch } from '../state/route-search'
import { Account, Badge, LicenseDate, PageHeading, SearchInput, Table } from '../components/admin'
import { Combobox } from '../components/ui/combobox'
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
  const columns: ColumnDef<License>[] = [
    { id: 'account', header: 'Akun', cell: ({ row: { original: license } }) =>
      <Link className="group/account border-0 bg-transparent p-0 text-left" to={paths.customerDetail} params={{ id: license.customerId }}><Account license={license} /></Link> },
    { id: 'key', header: 'Kode Lisensi', cell: ({ row: { original: license } }) =>
      <button className="cursor-pointer text-left font-semibold text-blue-600 hover:text-blue-700 hover:underline font-mono text-xs" onClick={() => openLicense(license.key)}>{license.key}</button> },
    { id: 'plan', header: 'Paket', accessorFn: (license) => plans.find((plan) => plan.id === license.planId)?.name || '—' },
    { id: 'quota', header: 'Device', cell: ({ row: { original: license } }) =>
      <span className="whitespace-nowrap tabular-nums">{license.used} / {license.limit}</span> },
    { id: 'expires', header: 'Berlaku Sampai', cell: ({ row }) => <LicenseDate license={row.original} /> },
    { id: 'value', header: 'Nilai', accessorFn: (license) => money(license.value),
      meta: {
        headerClassName: "text-right",
        cellProps: () => ({ className: "text-right font-mono tabular-nums" }),
      } },
    { id: 'status', header: 'Status', cell: ({ row: { original: license } }) =>
      <Badge status={license.status} label={license.statusLabel} /> },
    { id: 'actions', header: () => <span className="sr-only">Aksi</span>, cell: ({ row: { original: license } }) =>
      <Button variant="ghost" size="icon" aria-label={'Detail ' + license.key} onClick={() => openLicense(license.key)}><EllipsisVertical size={16} strokeWidth={1.8} aria-hidden="true" /></Button> },
  ]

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
      <Button variant="outline" onClick={download}><Download size={18} strokeWidth={1.8} aria-hidden="true" />Export CSV</Button>
      <Button onClick={issue}><Plus size={18} strokeWidth={1.8} aria-hidden="true" />Terbitkan Lisensi</Button>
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
        <Combobox id={id + '-plan'} value={filters.plan}
          options={[{ value: '', label: 'Semua paket' }, ...plans.map((plan) => ({ value: plan.id, label: plan.name }))]}
          onValueChange={(value) => updateSearch({ plan: value || undefined, page: undefined })} />
      </FilterField>
      <FilterField id={id + '-status'} label="Status">
        <Combobox id={id + '-status'} value={status}
          options={statusFilters.map(([key, label]) => {
            const count = key === 'all' ? licenses.length : licenses.filter((row) => licenseBucket(row) === key).length
            return { value: key, label: (key === 'all' ? 'Semua status' : label) + ' (' + rupiah.format(count) + ')' }
          })}
          onValueChange={(value) => {
            const selected = statusFilters.find(([key]) => key === value)?.[0]
            updateSearch({ status: selected === 'all' ? undefined : selected, page: undefined })
          }} />
      </FilterField>
      <FilterField id={id + '-date'} label="Berlaku sampai">
        <input id={id + '-date'} className="inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-[5px] text-sm text-slate-600" type="date" value={filters.date}
          onChange={(event) => updateSearch({ date: event.target.value || undefined, page: undefined })} />
      </FilterField>
    </FilterContent>
    <Table data={filtered} columns={columns} getRowId={(license) => license.key}
      pagination={{ pageIndex: current - 1, pageSize, label: 'Halaman lisensi', onPageChange: setPage }}
      footer={<span>{filtered.length ? 'Menampilkan ' + (start + 1) + '–' + Math.min(start + pageSize, filtered.length) + ' dari ' + rupiah.format(filtered.length) + ' lisensi' : '0 lisensi'}</span>} />
  </>
}
