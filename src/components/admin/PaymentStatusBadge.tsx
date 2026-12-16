import type { PaymentStatus } from "../../state/payment-api";

const statusLabels: Record<PaymentStatus, string> = {
  pending: "Menunggu pembayaran",
  paid: "Lunas",
  failed: "Gagal",
  refunded: "Dikembalikan",
  expired: "Kedaluwarsa",
};

const statusClasses: Record<PaymentStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  paid: "bg-emerald-50 text-emerald-700",
  failed: "bg-rose-50 text-rose-700",
  refunded: "bg-slate-100 text-slate-700",
  expired: "bg-rose-50 text-rose-700",
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus | string }) {
  const key = status as PaymentStatus;
  const label = statusLabels[key] ?? status;
  const tone = statusClasses[key] ?? "bg-slate-100 text-slate-700";
  return (
    <span
      className={`inline-flex h-6 w-fit items-center rounded-full px-2 text-xs font-medium whitespace-nowrap ${tone}`}
    >
      {label}
    </span>
  );
}
