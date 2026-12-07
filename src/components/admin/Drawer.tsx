import { Button } from "../ui/button";
import { X } from 'lucide-react'
import { Skeleton } from "../ui/skeleton";
import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'

export function Drawer({ title, close, submit, children, action = 'Simpan', error, pending = false }: {
  title: ReactNode; close: () => void; submit?: (form: FormData) => void; children: ReactNode; action?: string; error?: string; pending?: boolean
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
  return <dialog ref={ref} className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(480px,100%)] max-w-full border-0 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-950/50" aria-labelledby="drawer-title" onCancel={(event) => { event.preventDefault(); if (!pending) close() }}
    onClick={(event) => { if (!pending && event.target === event.currentTarget && event.clientX < event.currentTarget.getBoundingClientRect().left) close() }}>
    <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
      <h2 id="drawer-title" className="text-xl">{title}</h2>
      <Button type="button" variant="ghost" size="icon" aria-label="Tutup" onClick={close} disabled={pending}><X size={18} strokeWidth={1.8} aria-hidden="true" /></Button>
    </header>
    <span className="sr-only" role="status">{pending && 'Memproses permintaan'}</span>
    <form className="flex h-[calc(100%-63px)] flex-col" onSubmit={onSubmit} aria-busy={pending}>
      <div className="grid flex-1 content-start gap-4 overflow-auto p-5 [&_label]:grid [&_label]:min-w-0 [&_label]:gap-[5px] [&_label]:text-sm [&_label]:font-semibold [&_label]:text-slate-600 [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true]),textarea)]:min-h-[38px] [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true]),textarea)]:w-full [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true]),textarea)]:min-w-0 [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true]),textarea)]:rounded-lg [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true]),textarea)]:border [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true]),textarea)]:border-slate-300 [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true]),textarea)]:bg-white [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true]),textarea)]:px-2.5 [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true]),textarea)]:py-[7px] [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true]),textarea)]:font-normal [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true]),textarea)]:text-slate-900 [&_textarea]:resize-y [&_input[readonly]:not([data-slot=combobox-input],[aria-hidden=true])]:bg-slate-50">
        {children}{error && <p className="text-sm text-red-700" role="alert">{error}</p>}
      </div>
      <footer className="flex items-center justify-end gap-3 border-t border-slate-200 px-5 py-3.5">
        <Button variant="outline" type="button" onClick={close} disabled={pending}>{submit ? 'Batal' : 'Tutup'}</Button>
        {submit && <Button type="submit" disabled={pending} aria-label={pending ? 'Memproses permintaan' : undefined}>
          {pending ? <Skeleton className="h-4 w-20 bg-current opacity-40" /> : action}
        </Button>}
      </footer>
    </form>
  </dialog>
}
