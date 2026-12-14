import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Building2, Package, UserRound } from "lucide-react";
import { ActivityTimeline } from "./ActivityTimeline";
import { Badge } from "./Badge";
import { Drawer } from "./Drawer";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import { dateLabel, money, statuses } from "../../data";
import { paths } from "../../routes";
import {
  licenseDetailQuery,
  type LicenseListItem,
} from "../../state/license-api";

function expiry(license: LicenseListItem) {
  return license.status === "pending" ? null : license.expires_at;
}

function licenseDate(value: string | null | undefined) {
  return value ? dateLabel(value.slice(0, 10)) : "—";
}

function licenseTimestamp(value: string | null | undefined) {
  if (!value) return "—";
  const time = value.slice(11, 16);
  return time ? licenseDate(value) + ", " + time : licenseDate(value);
}

const paymentStatuses: Record<string, string> = {
  paid: "Lunas",
  pending: "Menunggu pembayaran",
  failed: "Gagal",
  expired: "Kedaluwarsa",
};

const paymentStatusStyles: Record<string, string> = {
  paid: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  failed: "bg-rose-50 text-rose-700",
  expired: "bg-rose-50 text-rose-700",
};

const bentoCard = "rounded-2xl border border-slate-200 bg-white p-4";

export function LicenseDetailDrawer({
  license,
  close,
}: {
  license: LicenseListItem;
  close: () => void;
  copy?: (value: string, source?: HTMLElement) => void;
}) {
  const detail = useQuery(licenseDetailQuery(license.id));

  if (detail.isPending) {
    return (
      <Drawer title="Detail Lisensi" close={close}>
        <div role="status" className="grid gap-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      </Drawer>
    );
  }

  if (detail.isError) {
    return (
      <Drawer title="Detail Lisensi" close={close} error={detail.error}>
        <div className={bentoCard + " grid gap-4"}>
          <p className="text-sm text-slate-600">Detail lisensi gagal dimuat.</p>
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

  const { license: item, payments, activity } = detail.data;
  const priceDisplay =
    item.price_text ||
    (item.price !== null && item.price !== undefined ? money(item.price) : "—");

  return (
    <Drawer title="Detail Lisensi" close={close}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <section
          className={
            bentoCard +
            " grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-2 sm:divide-x sm:divide-slate-100"
          }
        >
          <div className="grid content-start gap-2">
            <div className="flex items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-700">
                <UserRound className="size-4" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-slate-500">Akun</span>
            </div>
            <div className="grid gap-0 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold wrap-anywhere text-slate-950">
                  {item.account_name || "—"}
                </span>
                {item.account_role_label && (
                  <span className="inline-flex h-6 items-center rounded-full bg-slate-100 px-2 text-xs font-medium text-slate-600">
                    {item.account_role_label}
                  </span>
                )}
              </div>
              <span className="text-xs wrap-anywhere text-slate-600">
                {item.account_email || "—"}
              </span>
            </div>
          </div>

          <div className="grid content-start gap-2 border-t border-slate-100 pt-4 sm:border-t-0 sm:pt-0 sm:pl-4">
            <div className="flex items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-700">
                <Building2 className="size-4" aria-hidden="true" />
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Pelanggan
              </span>
            </div>
            <div className="grid gap-0 text-sm">
              {item.customer_id ? (
                <Link
                  to={paths.customerDetail}
                  params={{ id: String(item.customer_id) }}
                  onClick={close}
                  className="font-semibold wrap-anywhere text-blue-600 hover:underline"
                >
                  {item.company_name || "Pelanggan #" + item.customer_id}
                </Link>
              ) : (
                <span className="font-semibold wrap-anywhere text-slate-950">
                  {item.company_name || "—"}
                </span>
              )}
              <span className="text-xs wrap-anywhere text-slate-600">
                {item.customer_email || "—"}
              </span>
            </div>
          </div>
        </section>

        <section className={bentoCard + " grid gap-4 sm:col-span-2"}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <span className="min-w-0 font-mono text-sm font-semibold tracking-tight wrap-anywhere text-slate-950">
              {item.license_key}
            </span>
            <Badge
              status={item.status}
              label={item.status_label || statuses[item.status]}
            />
          </div>

          {item.status === "pending" && (
            <p className="rounded-xl bg-amber-50 px-4 py-2 text-xs font-medium text-amber-800">
              Akun menunggu pelunasan tagihan dan belum aktif.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                <Package className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-base font-semibold wrap-anywhere text-slate-950">
                  {item.plan || "—"}
                </p>
                <p className="text-xs wrap-anywhere text-slate-500">
                  {item.product || "—"}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Harga</p>
              <p className="text-base font-semibold text-slate-950 tabular-nums">
                {priceDisplay}
              </p>
            </div>
          </div>

          <div className="grid gap-4 rounded-xl bg-slate-50 p-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-0">
                <span className="text-xs text-slate-500">Mulai berlaku</span>
                <span className="text-sm font-semibold text-slate-900 tabular-nums">
                  {item.status === "pending"
                    ? "—"
                    : licenseDate(item.starts_at)}
                </span>
              </div>
              <div className="grid gap-0">
                <span className="flex items-center gap-2 text-xs text-slate-500">
                  Berlaku sampai
                </span>
                <span className="text-sm font-semibold text-slate-950 tabular-nums">
                  {licenseDate(expiry(item))}
                </span>
              </div>
            </div>
            {item.last_renewed_at && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2 text-xs">
                <span className="text-slate-500">Terakhir diperpanjang</span>
                <span className="font-medium text-slate-800 tabular-nums">
                  {licenseTimestamp(item.last_renewed_at)}
                </span>
              </div>
            )}
          </div>

          {item.notes?.trim() && (
            <div className="grid gap-2 border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                Catatan
              </div>
              <p className="text-sm whitespace-pre-line wrap-anywhere text-slate-700">
                {item.notes.trim()}
              </p>
            </div>
          )}
        </section>

        <section className={bentoCard + " grid gap-4 sm:col-span-2"}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Riwayat Tagihan
            </h3>
            <span className="inline-flex h-6 items-center rounded-full bg-slate-100 px-2 text-xs font-medium text-slate-600 tabular-nums">
              {payments.length}
            </span>
          </div>
          {payments.length > 0 ? (
            <ul className="grid gap-4">
              {payments.map((payment) => {
                const period =
                  payment.period_start || payment.period_end
                    ? `${licenseDate(payment.period_start)} – ${licenseDate(payment.period_end)}`
                    : null;
                const statusLabel =
                  paymentStatuses[payment.status] ?? payment.status;
                const statusStyle =
                  paymentStatusStyles[payment.status] ??
                  "bg-slate-200/70 text-slate-700";

                return (
                  <li
                    key={payment.id}
                    className="grid gap-4 rounded-xl bg-slate-50 p-4 text-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-base font-semibold text-slate-950 tabular-nums">
                          {payment.amount_text || money(payment.amount)}
                        </p>
                        <p className="font-mono text-xs wrap-anywhere text-slate-500">
                          {payment.invoice_no}
                        </p>
                      </div>
                      <span
                        className={`inline-flex h-6 shrink-0 items-center rounded-full px-2 text-xs font-medium whitespace-nowrap ${statusStyle}`}
                      >
                        {statusLabel}
                      </span>
                    </div>

                    {(period ||
                      payment.gateway ||
                      payment.paid_at ||
                      payment.expires_at) && (
                      <dl className="grid grid-cols-2 gap-4 border-t border-slate-200/70 pt-2 text-xs">
                        {period && (
                          <div className="grid gap-0">
                            <dt className="text-slate-500">Periode</dt>
                            <dd className="font-medium text-slate-800 tabular-nums">
                              {period}
                            </dd>
                          </div>
                        )}
                        {(payment.paid_at || payment.expires_at) && (
                          <div className="grid gap-0">
                            <dt className="text-slate-500">
                              {payment.paid_at ? "Dibayar" : "Batas bayar"}
                            </dt>
                            <dd className="font-medium text-slate-800 tabular-nums">
                              {licenseTimestamp(
                                payment.paid_at ?? payment.expires_at,
                              )}
                            </dd>
                          </div>
                        )}
                        {payment.gateway && (
                          <div className="col-span-2 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2">
                            <dt className="text-slate-500">Gateway</dt>
                            <dd className="font-medium text-slate-800">
                              {payment.gateway}
                            </dd>
                          </div>
                        )}
                      </dl>
                    )}

                    {/* {payment.payment_url && payment.status !== "paid" && (
                      <Button
                        size="sm"
                        variant="outline"
                        asChild
                        className="w-full bg-white"
                      >
                        <a
                          href={payment.payment_url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Buka tautan pembayaran
                          <ExternalLink
                            className="size-3.5"
                            aria-hidden="true"
                          />
                        </a>
                      </Button>
                    )} */}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-slate-500">Belum ada riwayat tagihan.</p>
          )}
        </section>

        <section className={bentoCard + " grid gap-4 sm:col-span-2"}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              Riwayat Aktivitas
            </h3>
            <span className="inline-flex h-6 items-center rounded-full bg-slate-100 px-2 text-xs font-medium text-slate-600 tabular-nums">
              {activity.length}
            </span>
          </div>
          <ActivityTimeline items={activity} />
        </section>
      </div>
    </Drawer>
  );
}
