import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Activity,
  FileText,
  KeyRound,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ReceiptText,
  StickyNote,
  Trash2,
  UserRound,
  Wallet,
} from "lucide-react";
import { Badge } from "./Badge";
import { Table } from "./Table";
import { CustomerActivityDrawer } from "./customers/CustomerActivityDrawer";
import { Button } from "../ui/button";
import { customerStatusLabels } from "../../customers";
import { money, rupiah } from "../../data";
import type {
  CustomerDetailData,
  CustomerLicense,
  CustomerPayment,
} from "../../state/customer-api";

const bentoCard = "min-w-0 rounded-2xl border border-slate-200 bg-white";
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

const customerStatusStyles: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700",
  suspended: "bg-amber-50 text-amber-700",
  deleted: "bg-rose-50 text-rose-700",
};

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

const licenseColumns: ColumnDef<CustomerLicense>[] = [
  {
    id: "account",
    header: "Akun",
    cell: ({ row: { original } }) => (
      <div>
        <div className="font-medium text-slate-900">
          {original.account_name || "—"}
        </div>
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
        <div className="font-medium text-slate-900">{original.product}</div>
        <div className="text-xs text-slate-500">{original.plan}</div>
      </div>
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
      meta: { cellProps: () => ({ className: "font-medium tabular-nums" }) },
    },
    {
      id: "method",
      header: "Metode",
      accessorFn: (payment) => payment.method || "—",
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.original.status;
        const style =
          paymentStatusStyles[status] ?? "bg-slate-100 text-slate-700";
        return (
          <span
            className={`inline-flex h-6 w-fit items-center rounded-full px-2 text-xs font-medium whitespace-nowrap ${style}`}
          >
            {paymentStatuses[status] ?? status}
          </span>
        );
      },
    },
    {
      id: "paid",
      header: "Dibayar Pada",
      accessorFn: (payment) => formatTimestamp(payment.paid_at),
    },
  ];
}

export function CustomerDetailContent({
  data: { customer, licenses, payments, activity },
  canDelete,
  onEdit,
  onDelete,
}: {
  data: CustomerDetailData;
  canDelete: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [activityOpen, setActivityOpen] = useState(false);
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
  const location = [customer.city, customer.province]
    .filter(Boolean)
    .join(", ");
  const statusStyle =
    customerStatusStyles[customer.status] ?? "bg-slate-100 text-slate-700";

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12">
      <header
        className={
          bentoCard + " flex flex-col justify-between gap-6 p-6 lg:col-span-8"
        }
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <div
              aria-hidden="true"
              className="grid size-14 shrink-0 place-items-center rounded-2xl bg-blue-600 text-lg font-semibold text-white"
            >
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="wrap-anywhere text-2xl font-semibold tracking-tight text-slate-950">
                  {customer.company_name}
                </h1>
                <span
                  className={`inline-flex h-6 items-center rounded-full px-2 text-xs font-medium whitespace-nowrap ${statusStyle}`}
                >
                  {customerStatusLabels[customer.status] ?? customer.status}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500">
                <span className="font-mono">{customer.customer_code}</span>
                {customer.joined_at && (
                  <span>Bergabung {formatDate(customer.joined_at)}</span>
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="outline" onClick={onEdit}>
              <Pencil aria-hidden="true" />
            </Button>
            {canDelete && (
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={onDelete}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>

        <dl
          aria-label="Informasi pelanggan"
          className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          <div className="flex min-w-0 items-start gap-2">
            <UserRound
              className="mt-0 size-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <div className="min-w-0 text-sm">
              <dt className="text-xs text-slate-500">Nama PIC</dt>
              <dd className="font-medium wrap-anywhere text-slate-900">
                {customer.pic_name || "—"}
              </dd>
            </div>
          </div>
          <div className="flex min-w-0 items-start gap-2">
            <Mail
              className="mt-0 size-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <div className="min-w-0 text-sm">
              <dt className="text-xs text-slate-500">Email</dt>
              <dd className="font-medium wrap-anywhere text-slate-900">
                {customer.email || "—"}
              </dd>
            </div>
          </div>
          <div className="flex min-w-0 items-start gap-2">
            <Phone
              className="mt-0 size-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <div className="min-w-0 text-sm">
              <dt className="text-xs text-slate-500">Telepon</dt>
              <dd className="font-medium wrap-anywhere text-slate-900">
                {customer.phone || "—"}
              </dd>
            </div>
          </div>
          <div className="flex min-w-0 items-start gap-2">
            <MapPin
              className="mt-0 size-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <div className="min-w-0 text-sm">
              <dt className="text-xs text-slate-500">Kota / Provinsi</dt>
              <dd className="font-medium wrap-anywhere text-slate-900">
                {location || "—"}
              </dd>
            </div>
          </div>
          {customer.npwp && (
            <div className="flex min-w-0 items-start gap-2">
              <FileText
                className="mt-0 size-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <div className="min-w-0 text-sm">
                <dt className="text-xs text-slate-500">NPWP</dt>
                <dd className="font-mono font-medium wrap-anywhere text-slate-900">
                  {customer.npwp}
                </dd>
              </div>
            </div>
          )}
          {customer.address && (
            <div className="flex min-w-0 items-start gap-2 sm:col-span-2 xl:col-span-3">
              <MapPin
                className="mt-0 size-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <div className="min-w-0 text-sm">
                <dt className="text-xs text-slate-500">Alamat</dt>
                <dd className="font-medium wrap-anywhere text-slate-900">
                  {customer.address}
                </dd>
              </div>
            </div>
          )}
        </dl>

        {customer.notes?.trim() && (
          <div className="grid gap-2 rounded-xl bg-slate-50 p-4 text-sm">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <StickyNote
                className="size-4 text-slate-400"
                aria-hidden="true"
              />
              Catatan
            </div>
            <p className="whitespace-pre-line wrap-anywhere text-slate-700">
              {customer.notes.trim()}
            </p>
          </div>
        )}
      </header>

      <div className="grid grid-cols-2 content-start gap-4 lg:col-span-4">
        <section
          className={
            bentoCard + " col-span-2 flex flex-col justify-between gap-4 p-6"
          }
        >
          <div className="flex items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
              <Wallet className="size-4" aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Total Dibayar
            </span>
          </div>
          <p className="text-2xl font-semibold tracking-tight wrap-anywhere text-slate-950 tabular-nums">
            {customer.total_paid_text || money(customer.total_paid)}
          </p>
        </section>

        <section
          className={bentoCard + " flex flex-col justify-between gap-4 p-4"}
        >
          <div className="flex items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
              <KeyRound className="size-4" aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Lisensi
            </span>
          </div>
          <div>
            <p className="font-mono text-xl font-semibold text-slate-950 tabular-nums">
              {rupiah.format(customer.license_active)} /{" "}
              {rupiah.format(customer.license_total)}
            </p>
            {/* <p className="text-xs text-slate-500">Aktif / total</p> */}
          </div>
        </section>

        <section
          className={bentoCard + " flex flex-col justify-between gap-4 p-4"}
        >
          <div className="flex items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-700">
              <ReceiptText className="size-4" aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold text-slate-500">
              Tagihan
            </span>
          </div>
          <div>
            <p className="text-xl font-semibold text-slate-950 tabular-nums">
              {rupiah.format(payments.length)}
            </p>
            {/* <p className="text-xs text-slate-500">
              {customer.license_pending
                ? `${rupiah.format(customer.license_pending)} tertunda`
                : "Total invoice"}
            </p> */}
          </div>
        </section>
      </div>

      <section id="lisensi" className="min-w-0 space-y-4 lg:col-span-12">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              Akun dalam Toko
            </h2>
            <span className="inline-flex h-6 items-center rounded-full bg-slate-100 px-2 text-xs font-medium text-slate-600 tabular-nums">
              {licenses.length}
            </span>
          </div>
        </div>
        <Table
          data={licenses}
          columns={licenseColumns}
          getRowId={(row) => String(row.id)}
          emptyMessage="Belum ada lisensi."
        />
      </section>

      <section id="pembayaran" className="min-w-0 space-y-4 lg:col-span-12">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              Riwayat Tagihan
            </h2>
            <span className="inline-flex h-6 items-center rounded-full bg-slate-100 px-2 text-xs font-medium text-slate-600 tabular-nums">
              {payments.length}
            </span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setActivityOpen(true)}
          >
            <Activity aria-hidden="true" />
            Riwayat Aktivitas
            <span className="inline-flex h-6 items-center rounded-full bg-slate-100 px-2 text-xs font-medium text-slate-600 tabular-nums">
              {activity.length}
            </span>
          </Button>
        </div>
        <Table
          data={payments}
          columns={paymentColumns(accounts)}
          getRowId={(row) => String(row.id)}
          emptyMessage="Belum ada tagihan."
        />
      </section>

      {activityOpen && (
        <CustomerActivityDrawer
          activity={activity}
          close={() => setActivityOpen(false)}
        />
      )}
    </div>
  );
}
