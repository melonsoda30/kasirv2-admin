import { KeyRound, Search, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { customerList } from '../customers'
import { matchesLicense } from '../licenses'
import type { License } from '../data'
import { paths } from '../routes'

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

  return <form className="relative flex min-h-[38px] w-[300px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-slate-500 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/25 max-md:w-[min(300px,53vw)] max-md:[&_kbd]:hidden" role="search" onSubmit={(event) => {
    event.preventDefault()
    if (results[0]) selectLicense(results[0].key)
    else if (customers[0]) selectCustomer(customers[0].customerId)
  }}>
    <Search size={17} strokeWidth={1.8} aria-hidden="true" />
    <input ref={search} type="search" value={query} placeholder="Cari lisensi, pelanggan..." aria-label="Cari lisensi atau pelanggan"
      className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-slate-900 focus:outline-none focus:shadow-none"
      aria-expanded={open} aria-controls="search-results" onFocus={onOpen}
      onChange={(event) => { setQuery(event.target.value); onOpen() }} />
    <kbd className="rounded border border-slate-200 bg-white px-1.5 font-mono text-xs whitespace-nowrap">⌘ K</kbd>
    <div className="absolute top-full right-0 z-10 mt-2 min-w-full rounded-xl border border-slate-200 bg-white p-3 text-slate-900 shadow-lg w-[320px] max-md:right-auto max-md:left-0 max-md:w-[min(320px,80vw)] [&>button]:flex [&>button]:w-full [&>button]:items-center [&>button]:gap-2.5 [&>button]:rounded-lg [&>button]:border-0 [&>button]:bg-transparent [&>button]:p-2 [&>button]:text-left [&>button:hover]:bg-blue-50 [&_small]:block [&_small]:text-slate-500" id="search-results" hidden={!open}>
      {!term && <p className="text-sm text-slate-500">Masukkan kode lisensi, nama akun, atau pelanggan.</p>}
      {term && !results.length && !customers.length && <p className="text-sm text-slate-500">Tidak ada hasil yang cocok.</p>}
      {customers.map((row) => <button type="button" key={row.customerId} onClick={() => selectCustomer(row.customerId)}>
        <Users size={18} strokeWidth={1.8} aria-hidden="true" /><span><strong>{row.customer}</strong><small>{row.customerId}</small></span>
      </button>)}
      {results.map((row) => <button type="button" key={row.key} onClick={() => selectLicense(row.key)}>
        <KeyRound size={18} strokeWidth={1.8} aria-hidden="true" /><span><strong className="font-mono text-xs">{row.key}</strong><small>{row.account}</small></span>
      </button>)}
    </div>
  </form>
}
