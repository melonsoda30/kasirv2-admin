import type { PaymentStatus } from "../../state/payment-api";

const statusLabels: Record<PaymentStatus, string> = {
  pending: "Menunggu pembayaran",
  paid: "Lunas",
  failed: "Gagal",
  refunded: "Dikembalikan",
  expired: "Kedaluwarsa",
};

const statusStyles: Record<PaymentStatus, { pill: string; dot: string }> = {
  pending: { pill: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  paid: { pill: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  failed: { pill: "bg-rose-50 text-rose-700", dot: "bg-rose-500" },
  refunded: { pill: "bg-violet-50 text-violet-700", dot: "bg-violet-500" },
  expired: { pill: "bg-rose-50 text-rose-700", dot: "bg-rose-500" },
};

export function PaymentStatusBadge({ status }: { status: PaymentStatus | string }) {
  const key = status as PaymentStatus;
  const label = statusLabels[key] ?? status;
  const tone = statusStyles[key] ?? {
    pill: "bg-slate-100 text-slate-600",
    dot: "bg-slate-400",
  };
  return (
    <span
      className={`inline-flex h-6 w-fit items-center gap-2 rounded-full px-2 text-xs font-medium whitespace-nowrap ${tone.pill}`}
    >
      <span
        className={`size-1.5 shrink-0 rounded-full ${tone.dot}`}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}
