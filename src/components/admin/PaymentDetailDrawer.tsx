import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { Drawer } from "./Drawer";
import { PaymentStatusBadge } from "./PaymentStatusBadge";
import { BouncingDots } from "../ui/bouncing-dots";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import { dateLabel, money } from "../../data";
import { paths } from "../../routes";
import {
  paymentDetailQuery,
  type PaymentListItem,
} from "../../state/payment-api";

function formatDate(value: string | null | undefined) {
  return value ? dateLabel(value.slice(0, 10)) : "—";
}

function formatTimestamp(value: string | null | undefined) {
  if (!value) return "—";
  const time = value.slice(11, 16);
  return time ? `${formatDate(value)}, ${time}` : formatDate(value);
}

const cardClass = "rounded-2xl border border-slate-200 bg-white p-4";

export function PaymentDetailDrawer({
  payment,
  isOwner,
  retrying,
  onConfirm,
  onCancel,
  onRetry,
  close,
}: {
  payment: PaymentListItem;
  isOwner: boolean;
  retrying: boolean;
  onConfirm: (item: PaymentListItem) => void;
  onCancel: (item: PaymentListItem) => void;
  onRetry: (item: PaymentListItem) => void;
  close: () => void;
}) {
  const detail = useQuery(paymentDetailQuery(payment.id));

  if (detail.isPending) {
    return (
      <Drawer title="Detail Pembayaran" close={close}>
        <div role="status" className="grid gap-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
      </Drawer>
    );
  }

  if (detail.isError) {
    return (
      <Drawer title="Detail Pembayaran" close={close} error={detail.error}>
        <div className={`${cardClass} grid gap-4`}>
          <p className="text-sm text-slate-600">Detail pembayaran gagal dimuat.</p>
          <div>
            <Button
              type="button"
              variant="outline"
              disabled={detail.isFetching}
              onClick={() => void detail.refetch()}
            >
              Coba lagi
            </Button>
          </div>
        </div>
      </Drawer>
    );
  }

  const { payment: item } = detail.data;
  const amountDisplay = item.amount_text || money(item.amount);
  const periodDisplay =
    item.period_start || item.period_end
      ? `${formatDate(item.period_start)} – ${formatDate(item.period_end)}`
      : "—";

  return (
    <Drawer title="Detail Pembayaran" close={close}>
      <div className="grid gap-4">
        <section className={`${cardClass} grid gap-4`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="grid gap-2">
              <strong className="font-mono text-sm font-semibold text-slate-950">
                {item.invoice_no}
              </strong>
              <PaymentStatusBadge status={item.status} />
            </div>
            <div className="text-right">
              <span className="block text-xs text-slate-500">Nominal</span>
              <span className="text-lg font-bold text-slate-950">{amountDisplay}</span>
            </div>
          </div>

          {item.status === "pending" && (
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              {isOwner && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => onConfirm(item)}
                >
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  Konfirmasi Lunas
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={retrying}
                onClick={() => onRetry(item)}
              >
                {retrying ? (
                  <BouncingDots />
                ) : (
                  <>
                    <RefreshCw className="size-4" aria-hidden="true" />
                    Buat Ulang Invoice
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => onCancel(item)}
              >
                <XCircle className="size-4" aria-hidden="true" />
                Batalkan
              </Button>
            </div>
          )}
        </section>

        <section className={`${cardClass} grid gap-4`}>
          <h2 className="text-sm font-semibold text-slate-950">Informasi Tagihan</h2>
          <dl className="grid gap-2 text-sm [&>div]:flex [&>div]:items-baseline [&>div]:justify-between [&>div]:gap-4 [&_dt]:text-slate-500 [&_dd]:min-w-0 [&_dd]:text-right [&_dd]:font-medium [&_dd]:text-slate-950">
            <div>
              <dt>Pelanggan</dt>
              <dd>
                {item.customer_id ? (
                  <Link
                    to={paths.customerDetail}
                    params={{ id: String(item.customer_id) }}
                    className="font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                    onClick={close}
                  >
                    {item.company_name || `Pelanggan #${item.customer_id}`}
                  </Link>
                ) : (
                  item.company_name || "—"
                )}
              </dd>
            </div>
            <div>
              <dt>Lisensi</dt>
              <dd className="font-mono text-xs">{item.license_key || "—"}</dd>
            </div>
            <div>
              <dt>Periode</dt>
              <dd>{periodDisplay}</dd>
            </div>
            <div>
              <dt>Metode</dt>
              <dd className="uppercase">{item.method || "—"}</dd>
            </div>
            <div>
              <dt>{item.status === "paid" ? "Dibayar pada" : "Batas bayar"}</dt>
              <dd>
                {formatTimestamp(
                  item.status === "paid" ? item.paid_at : item.expires_at,
                )}
              </dd>
            </div>
            {item.note && (
              <div>
                <dt>Catatan</dt>
                <dd className="wrap-anywhere">{item.note}</dd>
              </div>
            )}
          </dl>
        </section>
      </div>
    </Drawer>
  );
}
