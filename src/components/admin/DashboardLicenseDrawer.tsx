import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { dateLabel, money } from '../../data'
import { useAdminOutlet } from '../../state/admin-outlet'
import { dashboardKey, issueLicense, licenseCustomersQuery, licensePlansQuery, renewLicense, type ExpiringLicense } from '../../state/dashboard-api'
import { Drawer } from './Drawer'
import { Select } from './Select'

function useDashboardLicenseMutation<T, R>(mutationFn: (variables: T) => Promise<R>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: dashboardKey }) },
  })
}

export function IssueDashboardLicense({ close }: { close: () => void }) {
  const { notify } = useAdminOutlet()
  const [customerSearch, setCustomerSearch] = useState('')
  const [page, setPage] = useState(1)
  const [customerId, setCustomerId] = useState('')
  const [role, setRole] = useState<'owner' | 'staff'>('owner')
  const customers = useQuery(licenseCustomersQuery(customerSearch.trim(), page))
  const plans = useQuery(licensePlansQuery)
  const issue = useDashboardLicenseMutation(issueLicense)
  const optionsError = customers.error ?? plans.error
  const rows = customers.data?.data ?? []
  const ready = !!customerId && !!plans.data?.length && !optionsError

  function submit(form: FormData) {
    const field = (name: string) => String(form.get(name) ?? '').trim()
    issue.mutate({
      customer_id: Number(customerId),
      plan_id: Number(form.get('plan')),
      account_role: role,
      account_name: field('account'),
      account_email: field('email'),
      store_ref: field('store'),
    }, { onSuccess: ({ data }) => { notify('Lisensi ' + data.license_key + ' berhasil diterbitkan.'); close() } })
  }

  function changePage(next: number) {
    setPage(next)
    setCustomerId('')
  }

  return <Drawer title="Terbitkan Lisensi" close={close} action="Terbitkan" submit={ready ? submit : undefined}
    pending={issue.isPending} error={issue.error?.message ?? optionsError?.message}>
    <label>Cari pelanggan<input type="search" value={customerSearch} disabled={issue.isPending}
      onChange={(event) => { setCustomerSearch(event.target.value); changePage(1) }} /></label>
    <label>Pelanggan<Select value={customerId} onChange={(event) => setCustomerId(event.target.value)}
      disabled={issue.isPending || !rows.length} required>
      <option value="">{customers.isPending ? 'Memuat pelanggan…' : rows.length ? 'Pilih pelanggan' : 'Pelanggan aktif tidak ditemukan'}</option>
      {rows.map((row) => <option key={row.id} value={row.id}>{row.company_name}</option>)}
    </Select></label>
    {(page > 1 || (customers.data?.meta?.total_pages ?? 0) > page) && <div className="field-grid">
      <button className="button" type="button" disabled={page === 1 || issue.isPending} onClick={() => changePage(page - 1)}>Sebelumnya</button>
      <button className="button" type="button" disabled={page >= (customers.data?.meta?.total_pages ?? 0) || issue.isPending}
        onClick={() => changePage(page + 1)}>Berikutnya</button>
    </div>}
    <label>Paket<Select name="plan" disabled={issue.isPending || !plans.data?.length} required defaultValue="">
      <option value="" disabled>{plans.isPending ? 'Memuat paket…' : plans.data?.length ? 'Pilih paket' : 'Paket aktif tidak tersedia'}</option>
      {plans.data?.map((plan) => <option key={plan.id} value={plan.id}>{plan.product_name} · {plan.name} · {money(plan.price)}</option>)}
    </Select></label>
    <label>Peran akun<Select value={role} disabled={issue.isPending} onChange={(event) => setRole(event.target.value === 'staff' ? 'staff' : 'owner')}>
      <option value="owner">Pemilik</option><option value="staff">Staf</option>
    </Select></label>
    <label>Nama akun<input name="account" required maxLength={100} readOnly={issue.isPending} /></label>
    <label>Email akun<input name="email" type="email" required readOnly={issue.isPending} /></label>
    <label>{role === 'staff' ? 'Kode toko' : 'Kode toko (opsional)'}<input name="store" required={role === 'staff'} readOnly={issue.isPending} /></label>
    <p className="secondary">Lisensi langsung aktif. Terbitkan setelah pembayaran diterima di luar sistem.</p>
    {optionsError && <button className="button" type="button" onClick={() => {
      if (customers.isError) void customers.refetch()
      if (plans.isError) void plans.refetch()
    }}>Coba lagi</button>}
  </Drawer>
}

export function RenewDashboardLicense({ license, close }: { license: ExpiringLicense; close: () => void }) {
  const { notify } = useAdminOutlet()
  const renew = useDashboardLicenseMutation(renewLicense)

  return <Drawer title="Perpanjang Lisensi" close={close} action="Perpanjang" pending={renew.isPending} error={renew.error?.message}
    submit={() => renew.mutate(license.id, { onSuccess: ({ data }) => {
      notify('Lisensi diperpanjang hingga ' + dateLabel(data.expires_at) + '.')
      close()
    } })}>
    <p><strong>{license.company_name}</strong> · <span className="mono">{license.license_key}</span></p>
    <p>Masa berlaku saat ini hingga {dateLabel(license.expires_at)}. Lisensi akan diperpanjang sesuai durasi paket {license.plan}.</p>
  </Drawer>
}
