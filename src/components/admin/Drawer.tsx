import { Button } from "../ui/button";
import { Toaster } from "../ui/sonner";
import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'

export function Drawer({ title, close, children, error }: {
  title: ReactNode; close: () => void; children: ReactNode; error?: Error | string;
}) {
  const titleId = useId()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => { dialog?.close() }
  }, [])
  return <dialog ref={ref} data-toast-scope={titleId} className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(480px,100%)] max-w-full border-0 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-950/50 open:flex open:flex-col" aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); close() }}
    onClick={(event) => { if (event.target === event.currentTarget && event.clientX < event.currentTarget.getBoundingClientRect().left) close() }}>
    <Toaster id={titleId} error={error} />
    <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
      <h2 id={titleId} className="text-xl">{title}</h2>
      <Button type="button" variant="ghost" size="icon" aria-label="Tutup" onClick={close}><X size={18} strokeWidth={1.8} aria-hidden="true" /></Button>
    </header>
    <div className="grid flex-1 content-start gap-4 overflow-auto p-5">
      {children}
    </div>
    <footer className="flex shrink-0 items-center justify-end gap-3 border-t border-slate-200 px-5 py-3.5">
      <Button variant="outline" type="button" onClick={close}>Tutup</Button>
    </footer>
  </dialog>
}
