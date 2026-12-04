import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'
import { Icon } from './Icon'

export function Drawer({ title, close, submit, children, action = 'Simpan', danger = false, error, pending = false }: {
  title: string; close: () => void; submit?: (form: FormData) => void; children: ReactNode; action?: string; danger?: boolean; error?: string; pending?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => { dialog?.close() }
  }, [])
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!pending) submit?.(new FormData(event.currentTarget))
  }
  return <dialog ref={ref} className="drawer" aria-labelledby="drawer-title" onCancel={(event) => { event.preventDefault(); if (!pending) close() }}
    onClick={(event) => { if (!pending && event.target === event.currentTarget && event.clientX < event.currentTarget.getBoundingClientRect().left) close() }}>
    <header><h2 id="drawer-title">{title}</h2><button type="button" className="icon-button" aria-label="Tutup" onClick={close} disabled={pending}><Icon name="close" /></button></header>
    <form onSubmit={onSubmit} aria-busy={pending}>
      <div className="drawer-body">{children}{error && <p className="form-error" role="alert">{error}</p>}</div>
      <footer><button className="button" type="button" onClick={close} disabled={pending}>{submit ? 'Batal' : 'Tutup'}</button>
        {submit && <button className={'button ' + (danger ? 'danger-button' : 'primary')} type="submit" disabled={pending}>{pending ? 'Memproses…' : action}</button>}</footer>
    </form>
  </dialog>
}
