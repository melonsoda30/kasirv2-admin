import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { AdminFormDialog } from "./AdminFormDialog";
import { money } from "../../data";
import { licenseListKey } from "../../state/license-api";
import {
  cancelPayment,
  paymentListKey,
  type PaymentListItem,
} from "../../state/payment-api";

const cancelPaymentSchema = z.object({
  reason: z.string().trim().max(500, "Alasan maksimal 500 karakter.").optional(),
});

export function CancelPaymentDialog({
  payment,
  close,
}: {
  payment: PaymentListItem;
  close: () => void;
}) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: cancelPayment,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: paymentListKey }),
        queryClient.invalidateQueries({ queryKey: licenseListKey }),
      ]);
      toast.success(`Tagihan ${payment.invoice_no} berhasil dibatalkan.`);
      close();
    },
  });

  const amountDisplay = payment.amount_text || money(payment.amount);

  return (
    <AdminFormDialog
      title="Batalkan Tagihan"
      close={close}
      action="Batalkan Tagihan"
      destructive
      compact
      pending={mutation.isPending}
      error={mutation.error ?? undefined}
      schema={cancelPaymentSchema}
      submit={(form) => {
        const reason = String(form.get("reason") ?? "").trim();
        mutation.mutate({
          id: payment.id,
          ...(reason ? { reason } : {}),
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
      </div>
      <p className="text-sm text-slate-600">
        Tagihan akan diubah menjadi kedaluwarsa dan lisensi yang masih menunggu
        pembayaran akan ikut dicabut.
      </p>
      <label>
        Alasan pembatalan
        <textarea
          name="reason"
          rows={3}
          maxLength={500}
          placeholder="Contoh: Pelanggan membatalkan pesanan"
        />
      </label>
    </AdminFormDialog>
  );
}
