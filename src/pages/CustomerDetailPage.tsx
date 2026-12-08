import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { Activity } from "lucide-react";
import { Badge, Table } from "../components/admin";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { ErrorToast } from "../components/ui/sonner";
import { customerStatusLabels } from "../customers";
import { money } from "../data";
import { adminRouteIds, paths } from "../routes";
import {
  customerDetailQuery,
  type CustomerLicense,
  type CustomerPayment,
  type CustomerDetailData,
} from "../state/customer-api";

const card = "min-w-0 rounded-xl border border-slate-200 bg-white";
const dateFormatter = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" });

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value.slice(0, 10) + "T00:00:00");
  return Number.isNaN(date.getTime()) ? value : dateFormatter.format(date);
}

function formatTimestamp(value: string | null) {
  if (!value) return "—";
  const time = value.slice(11, 16);
  return time ? formatDate(value) + ", " + time : formatDate(value);
}

const licenseColumns: ColumnDef<CustomerLicense>[] = [
  {
    id: "account",
    header: "Akun",
    cell: ({ row: { original } }) => (
      <div>
        <div className="font-medium">{original.account_name || "—"}</div>
        <div className="text-xs text-slate-500">
          {original.account_role_label}
        </div>
      </div>
    ),
  },
  {
    accessorKey: "license_key",
    header: "Kode Lisensi",
    meta: { cellProps: () => ({ className: "font-mono text-xs" }) },
  },
  {
    id: "plan",
    header: "Paket",
    cell: ({ row: { original } }) => (
      <div>
        {original.product}
        <div className="text-xs text-slate-500">{original.plan}</div>
      </div>
    ),
  },
  {
    id: "devices",
    header: "Perangkat",
    cell: ({ row: { original } }) => (
      <span className="whitespace-nowrap tabular-nums">
        {original.device_used} / {original.device_limit}
      </span>
    ),
  },
  {
    id: "expires",
    header: "Berlaku Sampai",
    accessorFn: (license) => formatDate(license.expires_at),
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => <Badge label={row.original.status_label} />,
  },
];

const paymentStatuses: Record<string, string> = {
  paid: "Lunas",
  pending: "Menunggu pembayaran",
  failed: "Gagal",
  expired: "Kedaluwarsa",
};

function paymentColumns(
  accounts: Map<string, string | null>,
): ColumnDef<CustomerPayment>[] {
  return [
    {
      accessorKey: "invoice_no",
      header: "No. Invoice",
      meta: { cellProps: () => ({ className: "font-mono text-xs" }) },
    },
    {
      id: "account",
      header: "Akun",
      accessorFn: (payment) =>
        accounts.get(payment.license_key) || payment.license_key || "—",
    },
    {
      id: "period",
      header: "Periode",
      accessorFn: ({ period_start, period_end }) =>
        period_start || period_end
          ? formatDate(period_start) + " – " + formatDate(period_end)
          : "—",
    },
    {
      id: "amount",
      header: "Nominal",
      accessorFn: (payment) => payment.amount_text || money(payment.amount),
    },
    {
      id: "method",
      header: "Metode",
      accessorFn: (payment) => payment.method || "—",
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge
          label={paymentStatuses[row.original.status] ?? row.original.status}
        />
      ),
    },
    {
      id: "paid",
      header: "Dibayar Pada",
      accessorFn: (payment) => formatTimestamp(payment.paid_at),
    },
  ];
}

export default function CustomerDetailPage() {
  const { id } = useParams({ from: adminRouteIds.customerDetail });
  const customerId = Number(id);
  const validId =
    /^\d+$/.test(id) && Number.isSafeInteger(customerId) && customerId > 0;
  const result = useQuery({
    ...customerDetailQuery(customerId),
    enabled: validId,
  });

  return (
    <div className="grid min-w-0 gap-5">
      {!validId ? (
        <div>
          <ErrorToast error="ID pelanggan tidak valid." />
          <Button asChild variant="outline">
            <Link to={paths.customers}>Kembali ke daftar pelanggan</Link>
          </Button>
        </div>
      ) : result.isPending ? (
        <div role="status" className="grid gap-4">
          <span className="sr-only">Memuat detail pelanggan</span>
          <Skeleton className="h-28" />
          <Skeleton className="h-64" />
          <Skeleton className="h-40" />
        </div>
      ) : result.isError ? (
        <div>
          <ErrorToast error={result.error} title="Detail pelanggan gagal dimuat." />
          <Button
            variant="outline"
            onClick={() => void result.refetch()}
            disabled={result.isFetching}
          >
            {result.isFetching ? (
              <Skeleton className="h-4 w-16" />
            ) : (
              "Coba lagi"
            )}
          </Button>
        </div>
      ) : (
        <CustomerDetail data={result.data} />
      )}
    </div>
  );
}

function CustomerDetail({
  data: { customer, licenses, payments, activity },
}: {
  data: CustomerDetailData;
}) {
  const initials = customer.company_name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  const accounts = new Map(
    licenses.map((license) => [license.license_key, license.account_name]),
  );
  const information = [
    ["Nama PIC", customer.pic_name],
    ["Email", customer.email],
    ["Telepon", customer.phone],
    ["Kota", customer.city],
  ];

  return (
    <>
      <header className={card + " overflow-hidden"}>
        <div className="flex items-center gap-4 border-b border-slate-200 bg-slate-50 px-5 py-6 sm:px-7 sm:py-8">
          <div
            aria-hidden="true"
            className="grid size-14 shrink-0 place-items-center rounded-xl bg-blue-700 text-lg font-semibold text-white sm:size-16"
          >
            {initials}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="wrap-anywhere text-2xl font-semibold tracking-tight sm:text-3xl">
                {customer.company_name}
              </h1>
              <Badge
                label={customerStatusLabels[customer.status] ?? customer.status}
              />
            </div>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
              <span className="font-mono">{customer.customer_code}</span>
              {customer.joined_at && (
                <span>Pelanggan sejak {formatDate(customer.joined_at)}</span>
              )}
            </div>
          </div>
        </div>
        <dl
          aria-label="Informasi pelanggan"
          className="grid grid-cols-2 gap-x-4 gap-y-3 border-b border-slate-200 px-5 py-4 sm:grid-cols-4 sm:px-7"
        >
          {information.map(([label, value]) => (
            <div key={label} className="min-w-0 space-y-1 text-sm">
              <dt className="text-slate-500">{label}</dt>
              <dd className="wrap-anywhere font-medium">{value || "?"}</dd>
            </div>
          ))}
        </dl>
        <dl className="grid divide-y divide-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            [
              "Total dibayar",
              customer.total_paid_text || money(customer.total_paid),
            ],
            [
              "Lisensi aktif",
              customer.license_active + " dari " + customer.license_total,
            ],
            ["Tagihan", payments.length],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex min-w-0 items-baseline justify-between gap-3 px-5 py-3 sm:block sm:px-7 sm:py-4"
            >
              <dt className="shrink-0 text-sm text-slate-500">{label}</dt>
              <dd className="wrap-anywhere text-right text-lg font-semibold tabular-nums sm:mt-1 sm:text-left">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
        <section id="lisensi" className="min-w-0 space-y-3">
          <h2 className="font-semibold">Akun dalam Toko</h2>
          <Table
            data={licenses}
            columns={licenseColumns}
            getRowId={(row) => String(row.id)}
            emptyMessage="Belum ada lisensi."
          />
        </section>
        <section id="aktivitas" className={card + " space-y-3 p-4 sm:p-5"}>
          <h2 className="font-semibold">Riwayat Aktivitas</h2>
          {activity.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada aktivitas.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {activity.map((item) => (
                <li
                  key={item.id}
                  className="flex items-start gap-3 py-3 text-sm first:pt-0 last:pb-0"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-700">
                    <Activity className="size-4" aria-hidden="true" />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-4 gap-y-1">
                    <div className="min-w-0 wrap-anywhere">
                      <p className="font-medium">{item.title}</p>
                      {item.detail && (
                        <p className="text-slate-600">{item.detail}</p>
                      )}
                      {item.actor_name && (
                        <p className="text-xs text-slate-500">
                          {item.actor_name}
                        </p>
                      )}
                    </div>
                    <time
                      className="text-xs text-slate-500"
                      dateTime={item.created_at.replace(" ", "T")}
                    >
                      {formatTimestamp(item.created_at)}
                    </time>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <section id="pembayaran" className="min-w-0 space-y-3">
        <h2 className="font-semibold">Riwayat Tagihan</h2>
        <Table
          data={payments}
          columns={paymentColumns(accounts)}
          getRowId={(row) => String(row.id)}
          emptyMessage="Belum ada tagihan."
        />
      </section>
    </>
  );
}
