import { useEffect } from "react";
import { toast, Toaster as Sonner } from "sonner";

type ErrorToastProps = {
  error?: Error | string | null;
  title?: string;
  toasterId?: string;
};

export function ErrorToast({ error, title, toasterId }: ErrorToastProps) {
  useEffect(() => {
    const message = typeof error === "string" ? error : error?.message;
    if (!message) return;
    const id = toast.error(title ?? message, {
      description: title ? message : undefined,
      toasterId,
    });
    return () => {
      toast.dismiss(id);
    };
  }, [error, title, toasterId]);

  return null;
}

export function Toaster({
  id,
  error,
}: {
  id?: string;
  error?: Error | string | null;
}) {
  return (
    <>
      <Sonner
        id={id}
        theme="light"
        position="top-center"
        // offset={{ top: id ? 64 : 80 }}
        // mobileOffset={{ top: id ? 64 : 80 }}
        className="z-40!"
        richColors
        // closeButton
        containerAriaLabel="Pemberitahuan"
        toastOptions={{ closeButtonAriaLabel: "Tutup pemberitahuan" }}
      />
      <ErrorToast error={error} toasterId={id} />
    </>
  );
}
