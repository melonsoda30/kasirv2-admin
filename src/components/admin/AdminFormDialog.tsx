import { useId, useRef, type FormEvent, type ReactNode } from "react";
import { useForm } from "@tanstack/react-form";
import { X } from "lucide-react";
import { toast } from "sonner";
import type { ZodType } from "zod";
import { BouncingDots } from "../ui/bouncing-dots";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { Toaster } from "../ui/sonner";

export function AdminFormDialog({
  title,
  close,
  submit,
  schema,
  children,
  footerStart,
  action = "Simpan",
  error,
  pending = false,
  destructive = false,
  compact = false,
}: {
  title: ReactNode;
  close: () => void;
  submit?: (form: FormData) => void;
  schema?: ZodType;
  children: ReactNode;
  footerStart?: ReactNode;
  action?: string;
  error?: Error | string;
  pending?: boolean;
  destructive?: boolean;
  compact?: boolean;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const toasterId = useId();
  const validationToastId = toasterId + "-validation";
  const form = useForm({
    defaultValues: { fields: null as FormData | null },
    validators: {
      onSubmit: ({ value }) => {
        if (!schema || !value.fields) return;
        const result = schema.safeParse(Object.fromEntries(value.fields));
        if (!result.success) {
          return [...new Set(result.error.issues.map((issue) => issue.message))];
        }
      },
    },
    onSubmit: ({ value }) => {
      toast.dismiss(validationToastId);
      if (value.fields) submit?.(value.fields);
    },
    onSubmitInvalid: ({ formApi }) => {
      const messages = formApi.state.errorMap.onSubmit;
      if (!messages?.length) return;
      toast.error("Periksa isian form.", {
        id: validationToastId,
        toasterId,
        description: (
          <ul className="grid gap-1">
            {messages.map((message) => <li key={message}>{message}</li>)}
          </ul>
        ),
      });
    },
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!submit || pending || form.state.isSubmitting) return;
    form.setFieldValue("fields", new FormData(event.currentTarget));
    void form.handleSubmit();
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !pending) close(); }}>
      <DialogContent
        aria-describedby={undefined}
        className={compact || destructive ? "max-w-md" : undefined}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          if (document.activeElement instanceof HTMLElement) opener.current = document.activeElement;
          titleRef.current?.focus({ preventScroll: true });
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (document.activeElement === document.body) {
            const target = opener.current?.isConnected ? opener.current : document.getElementById("main-content");
            target?.focus({ preventScroll: true });
          }
        }}
        onEscapeKeyDown={(event) => {
          if (pending || (event.target instanceof Element &&
            event.target.closest("[data-slot=combobox-input-group][data-popup-open]"))) {
            event.preventDefault();
          }
        }}
        onInteractOutside={(event) => {
          if (pending || destructive) event.preventDefault();
        }}
      >
        <Toaster id={toasterId} error={error} />
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-5 py-3">
          <DialogTitle ref={titleRef} tabIndex={-1} className="outline-none">{title}</DialogTitle>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Tutup" onClick={close} disabled={pending}>
            <X aria-hidden="true" />
          </Button>
        </header>
        <span className="sr-only" role="status">{pending && "Memproses permintaan"}</span>
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={onSubmit} aria-busy={pending}>
          <div className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto overscroll-contain p-5 [&_label]:grid [&_label]:min-w-0 [&_label]:gap-[5px] [&_label]:text-sm [&_label]:font-semibold [&_label]:text-slate-600 [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true],[type=checkbox]),textarea)]:min-h-[38px] [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true],[type=checkbox]),textarea)]:w-full [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true],[type=checkbox]),textarea)]:min-w-0 [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true],[type=checkbox]),textarea)]:rounded-lg [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true],[type=checkbox]),textarea)]:border [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true],[type=checkbox]),textarea)]:border-slate-300 [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true],[type=checkbox]),textarea)]:bg-white [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true],[type=checkbox]),textarea)]:px-2.5 [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true],[type=checkbox]),textarea)]:py-[7px] [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true],[type=checkbox]),textarea)]:font-normal [&_:is(input:not([data-slot=combobox-input],[aria-hidden=true],[type=checkbox]),textarea)]:text-slate-900 [&_textarea]:resize-y [&_input[readonly]:not([data-slot=combobox-input],[aria-hidden=true],[type=checkbox])]:bg-slate-50">
            {children}
          </div>
          <footer className="flex shrink-0 flex-wrap items-center gap-3 border-t border-slate-200 px-5 py-3.5">
            {footerStart}
            <div className="ml-auto flex items-center gap-3">
              <Button variant="outline" type="button" onClick={close} disabled={pending}>{submit ? "Batal" : "Tutup"}</Button>
              {submit && (
                <form.Subscribe selector={(state) => state.isSubmitting}>
                  {(isSubmitting) => (
                    <Button type="submit" className="relative" variant={destructive ? "destructive" : "default"} disabled={pending || isSubmitting}
                      aria-label={pending || isSubmitting ? "Memproses permintaan" : undefined}>
                      <span className={pending || isSubmitting ? "invisible" : undefined}>{action}</span>
                      {(pending || isSubmitting) && <BouncingDots className="absolute" />}
                    </Button>
                  )}
                </form.Subscribe>
              )}
            </div>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}
