import { useEffect, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { customerList } from '../customers'
import { matchesLicense } from '../licenses'
import type { License } from '../data'
import { paths } from '../routes'
import { Icon } from './admin/Icon'

export function GlobalSearch({ licenses, open, onOpen, onClose, onLicense }: {
  licenses: License[]
  open: boolean
  onOpen: () => void
  onClose: () => void
  onLicense: (key: string) => void
}) {
  const navigate = useNavigate()
  const search = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const term = query.trim().toLowerCase()
  const customers = term ? customerList(licenses).filter((row) => [row.customer, row.customerId].some((value) => value.toLowerCase().includes(term))).slice(0, 4) : []
  const results = term ? licenses.filter((row) => matchesLicense(row, term)).slice(0, 5) : []

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open], [aria-modal="true"]')) {
        event.preventDefault()
        search.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function selectCustomer(id: string) {
    setQuery('')
    onClose()
    void navigate({ to: paths.customerDetail, params: { id } })
  }

  function selectLicense(key: string) {
    setQuery('')
    onClose()
    onLicense(key)
  }

  return <form className="global-search" role="search" onSubmit={(event) => {
    event.preventDefault()
    if (results[0]) selectLicense(results[0].key)
    else if (customers[0]) selectCustomer(customers[0].customerId)
  }}>
    <Icon name="search" size={17} />
    <input ref={search} type="search" value={query} placeholder="Cari lisensi, pelanggan..." aria-label="Cari lisensi atau pelanggan"
      aria-expanded={open} aria-controls="search-results" onFocus={onOpen}
      onChange={(event) => { setQuery(event.target.value); onOpen() }} />
    <kbd>⌘ K</kbd>
    <div className="popover search-results" id="search-results" hidden={!open}>
      {!term && <p className="muted">Masukkan kode lisensi, nama akun, atau pelanggan.</p>}
      {term && !results.length && !customers.length && <p className="muted">Tidak ada hasil yang cocok.</p>}
      {customers.map((row) => <button type="button" key={row.customerId} onClick={() => selectCustomer(row.customerId)}>
        <Icon name="users" /><span><strong>{row.customer}</strong><small>{row.customerId}</small></span>
      </button>)}
      {results.map((row) => <button type="button" key={row.key} onClick={() => selectLicense(row.key)}>
        <Icon name="key" /><span><strong className="mono">{row.key}</strong><small>{row.account}</small></span>
      </button>)}
    </div>
  </form>
}
