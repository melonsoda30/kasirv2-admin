import { Button } from "../ui/button";
import { Toaster } from "../ui/sonner";
import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

export function Drawer({
  title,
  close,
  children,
  error,
}: {
  title: ReactNode;
  close: () => void;
  children: ReactNode;
  error?: Error | string;
}) {
  const titleId = useId();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      data-toast-scope={titleId}
      className="fixed inset-0 m-0 h-dvh w-dvw max-h-none max-w-none border-0 bg-transparent p-4 text-slate-900 backdrop:bg-slate-950/50 open:flex open:items-stretch open:justify-end"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <Toaster id={titleId} error={error} />
      <div className="pointer-events-none flex h-full w-[min(560px,100%)] max-w-full items-start justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Tutup"
          onClick={close}
          className="pointer-events-auto mt-2 shrink-0 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          <X size={18} strokeWidth={1.8} aria-hidden="true" />
        </Button>
        <div className="pointer-events-auto flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <header className="flex shrink-0 items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
            <h2 id={titleId} className="text-lg font-semibold text-slate-950">
              {title}
            </h2>
          </header>
          <div className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto overscroll-contain p-6">
            {children}
          </div>
        </div>
      </div>
    </dialog>
  );
}
