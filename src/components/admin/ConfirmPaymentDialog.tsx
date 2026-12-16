import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { AdminFormDialog } from "./AdminFormDialog";
import { money } from "../../data";
import { licenseListKey } from "../../state/license-api";
import {
  confirmPayment,
  paymentListKey,
  type PaymentListItem,
} from "../../state/payment-api";

const confirmPaymentSchema = z.object({
  note: z.string().trim().max(500, "Catatan maksimal 500 karakter.").optional(),
});

export function ConfirmPaymentDialog({
  payment,
  close,
}: {
  payment: PaymentListItem;
  close: () => void;
}) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: confirmPayment,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: paymentListKey }),
        queryClient.invalidateQueries({ queryKey: licenseListKey }),
      ]);
      toast.success(`Tagihan ${payment.invoice_no} berhasil dikonfirmasi lunas.`);
      close();
    },
  });

  const amountDisplay = payment.amount_text || money(payment.amount);

  return (
    <AdminFormDialog
      title="Konfirmasi Pembayaran Lunas"
      close={close}
      action="Konfirmasi Lunas"
      compact
      pending={mutation.isPending}
      error={mutation.error ?? undefined}
      schema={confirmPaymentSchema}
      submit={(form) => {
        const note = String(form.get("note") ?? "").trim();
        mutation.mutate({
          id: payment.id,
          ...(note ? { note } : {}),
        });
      }}
    >
      <div className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Nomor tagihan</span>
          <span className="font-mono text-xs font-semibold text-slate-950">
            {payment.invoice_no}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Nominal</span>
          <span className="font-semibold text-slate-950">{amountDisplay}</span>
        </div>
        {payment.company_name && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Pelanggan</span>
            <span className="font-medium text-slate-900">{payment.company_name}</span>
          </div>
        )}
      </div>
      <p className="text-sm text-slate-600">
        Tindakan ini menandai tagihan lunas secara manual dan langsung mengaktifkan
        lisensi terkait.
      </p>
      <label>
        Catatan konfirmasi
        <textarea
          name="note"
          rows={3}
          maxLength={500}
          placeholder="Contoh: Transfer BCA terverifikasi oleh owner"
        />
      </label>
    </AdminFormDialog>
  );
}
