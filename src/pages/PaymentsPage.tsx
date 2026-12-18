import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getRouteApi,
  Link,
  useNavigate,
  useSearch,
} from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import {
  CheckCircle2,
  Clock,
  EllipsisVertical,
  Eye,
  ReceiptText,
  RefreshCw,
  Wallet,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeading, SearchInput, Table } from "../components/admin";
import { CancelPaymentDialog } from "../components/admin/CancelPaymentDialog";
import { ConfirmPaymentDialog } from "../components/admin/ConfirmPaymentDialog";
import {
  FilterContent,
  FilterField,
  FilterTrigger,
} from "../components/admin/Filter";
import { PaymentDetailDrawer } from "../components/admin/PaymentDetailDrawer";
import { PaymentStatusBadge } from "../components/admin/PaymentStatusBadge";
import { useFilterDisclosure } from "../components/admin/use-filter-disclosure";
import { Button } from "../components/ui/button";
import { Combobox } from "../components/ui/combobox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { Skeleton } from "../components/ui/skeleton";
import { ErrorToast } from "../components/ui/sonner";
import { dateLabel, money } from "../data";
import { adminRouteIds, paths } from "../routes";
import { licenseListKey } from "../state/license-api";
import {
  defaultPaymentPageSize,
  paymentListKey,
  paymentsQuery,
  paymentStatusFilters,
  retryInvoice,
  type PaymentListItem,
  type PaymentStatus,
} from "../state/payment-api";
import type { PaymentSearch } from "../state/route-search";

const pageSizes = [5, 10, 25, 50, 100];
const adminRoute = getRouteApi(adminRouteIds.layout);

type PaymentAction = "detail" | "confirm" | "cancel";

function formatDate(value: string | null | undefined) {
  return value ? dateLabel(value.slice(0, 10)) : "—";
}

function formatTimestamp(value: string | null | undefined) {
  if (!value) return "—";
  const time = value.slice(11, 16);
  return time ? `${formatDate(value)}, ${time}` : formatDate(value);
}

export default function PaymentsPage() {
  const queryClient = useQueryClient();
  const { admin } = adminRoute.useRouteContext();
  const isOwner = admin?.role === "owner";
  const search = useSearch({ from: adminRouteIds.payments });
  const navigate = useNavigate({ from: paths.payments });
  const disclosure = useFilterDisclosure();
  const [selected, setSelected] = useState<{
    action: PaymentAction;
    payment: PaymentListItem;
  }>();

  const result = useQuery(paymentsQuery(search));

  const retryMutation = useMutation({
    mutationFn: retryInvoice,
    onSuccess: async (_res, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: paymentListKey }),
        queryClient.invalidateQueries({ queryKey: licenseListKey }),
      ]);
      toast.success(
        `Invoice untuk tagihan #${variables.id} berhasil dibuat ulang.`,
      );
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal membuat ulang invoice di gateway.",
      );
    },
  });

  const { data, meta, summary } = result.data ?? {};
  const status = search.status ?? "all";
  const page = search.page ?? 1;
  const pageSize = search.per_page ?? defaultPaymentPageSize;
  const lastPage = Math.max(1, meta?.total_pages ?? page);
  const outOfRange = !result.isPlaceholderData && page > lastPage;
  const loading = result.isPending || result.isPlaceholderData || outOfRange;

  function updateSearch(patch: Partial<PaymentSearch>, resetPage = true) {
    void navigate({
      search: (prev) => ({
        ...prev,
        ...patch,
        page: resetPage ? undefined : patch.page,
      }),
      replace: true,
    });
  }

  useEffect(() => {
    if (outOfRange) {
      void navigate({
        search: (prev) => ({
          ...prev,
          page: lastPage > 1 ? lastPage : undefined,
        }),
        replace: true,
      });
    }
  }, [lastPage, navigate, outOfRange]);

  const statusOptions = paymentStatusFilters.map(([value, label]) => ({
    value,
    label:
      summary && value !== "all" && value in summary
        ? `${label} (${summary[value as keyof typeof summary] ?? 0})`
        : label,
  }));

  const pageSizeOptions = pageSizes.map((size) => ({
    value: String(size),
    label: String(size),
  }));

  const pills = [
    ...(search.q?.trim()
      ? [
          {
            key: "q",
            label: "Pencarian",
            value: search.q.trim(),
            onRemove: () => updateSearch({ q: undefined }),
          },
        ]
      : []),
    ...(search.status
      ? [
          {
            key: "status",
            label: "Status",
            value:
              paymentStatusFilters.find(([k]) => k === search.status)?.[1] ??
              search.status,
            onRemove: () => updateSearch({ status: undefined }),
          },
        ]
      : []),
    ...(search.customer_id
      ? [
          {
            key: "customer_id",
            label: "Pelanggan",
            value: `#${search.customer_id}`,
            onRemove: () => updateSearch({ customer_id: undefined }),
          },
        ]
      : []),
    ...(search.per_page
      ? [
          {
            key: "per_page",
            label: "Per halaman",
            value: `${search.per_page} baris`,
            onRemove: () => updateSearch({ per_page: undefined }),
          },
        ]
      : []),
  ];

  const columns: ColumnDef<PaymentListItem>[] = [
    {
      id: "invoice_no",
      header: "Invoice",
      cell: ({ row }) => {
        const item = row.original;
        return (
          <button
            type="button"
            className="w-fit cursor-pointer text-left font-mono text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
            onClick={() => setSelected({ action: "detail", payment: item })}
          >
            {item.invoice_no}
          </button>
        );
      },
    },
    {
      id: "customer",
      header: "Pelanggan",
      cell: ({ row }) => {
        const item = row.original;
        return item.customer_id ? (
          <Link
            to={paths.customerDetail}
            params={{ id: String(item.customer_id) }}
            className="w-fit font-semibold text-slate-950 hover:text-blue-600 hover:underline"
          >
            {item.company_name || `Pelanggan #${item.customer_id}`}
          </Link>
        ) : (
          <span className="font-semibold text-slate-950">
            {item.company_name || "—"}
          </span>
        );
      },
    },
    {
      id: "amount",
      header: "Nominal",
      cell: ({ row }) => {
        const item = row.original;
        return (
          <span className="font-semibold text-slate-950">
            {item.amount_text || money(item.amount)}
          </span>
        );
      },
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row }) => <PaymentStatusBadge status={row.original.status} />,
    },
    {
      id: "time",
      header: "Waktu",
      cell: ({ row }) => {
        const item = row.original;
        return (
          <span className="text-sm whitespace-nowrap text-slate-700">
            {formatTimestamp(
              item.status === "paid" ? item.paid_at : item.expires_at,
            )}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => {
        const item = row.original;
        const isPending = item.status === "pending";
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Aksi untuk ${item.invoice_no}`}
              >
                <EllipsisVertical className="size-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onSelect={() =>
                  setSelected({ action: "detail", payment: item })
                }
              >
                <Eye className="size-4" aria-hidden="true" />
                Lihat Detail
              </DropdownMenuItem>
              {isPending && (
                <>
                  <DropdownMenuSeparator />
                  {isOwner && (
                    <DropdownMenuItem
                      onSelect={() =>
                        setSelected({ action: "confirm", payment: item })
                      }
                    >
                      <CheckCircle2 className="size-4" aria-hidden="true" />
                      Konfirmasi Lunas
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    disabled={retryMutation.isPending}
                    onSelect={() => retryMutation.mutate({ id: item.id })}
                  >
                    <RefreshCw className="size-4" aria-hidden="true" />
                    Buat Ulang Invoice
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() =>
                      setSelected({ action: "cancel", payment: item })
                    }
                  >
                    <XCircle className="size-4" aria-hidden="true" />
                    Batalkan Tagihan
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <div className="grid gap-6">
      <PageHeading
        title="Pembayaran"
        subtitle="Kelola tagihan dan pembayaran lisensi pelanggan"
      >
        <FilterTrigger {...disclosure} />
      </PageHeading>

      <FilterContent
        id={disclosure.id}
        open={disclosure.open}
        gridClassName="grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
        pills={pills}
      >
        <FilterField label="Cari pembayaran" id="payment-filter-query">
          <SearchInput
            id="payment-filter-query"
            value={search.q ?? ""}
            placeholder="Nomor invoice, lisensi, perusahaan, atau akun"
            onSearch={(q) => updateSearch({ q: q || undefined })}
          />
        </FilterField>
        <FilterField label="Status" id="payment-filter-status">
          <Combobox
            id="payment-filter-status"
            value={status}
            options={statusOptions}
            onValueChange={(value) =>
              updateSearch({
                status: value === "all" ? undefined : (value as PaymentStatus),
              })
            }
          />
        </FilterField>
        <FilterField label="Per halaman" id="payment-filter-per-page">
          <Combobox
            id="payment-filter-per-page"
            value={String(pageSize)}
            options={pageSizeOptions}
            onValueChange={(value) => {
              const num = Number(value);
              updateSearch({
                per_page: num === defaultPaymentPageSize ? undefined : num,
              });
            }}
          />
        </FilterField>
      </FilterContent>

      <ErrorToast error={result.error} />

      <section
        aria-label="Ringkasan pembayaran"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {result.isPending && !summary ? (
          <>
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </>
        ) : (
          <>
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/70 bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="inline-grid size-8 flex-none place-items-center rounded-xl bg-amber-50 text-amber-600">
                  <Clock size={16} strokeWidth={1.8} aria-hidden="true" />
                </span>
                Menunggu Pembayaran
              </div>
              <strong className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {summary?.pending_amount_text ||
                  money(summary?.pending_amount ?? 0)}
              </strong>
            </div>
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/70 bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="inline-grid size-8 flex-none place-items-center rounded-xl bg-blue-50 text-blue-600">
                  <Wallet size={16} strokeWidth={1.8} aria-hidden="true" />
                </span>
                Dibayar Bulan Ini
              </div>
              <strong className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {summary?.paid_this_month_text ||
                  money(summary?.paid_this_month ?? 0)}
              </strong>
            </div>
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/70 bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="inline-grid size-8 flex-none place-items-center rounded-xl bg-blue-50 text-blue-600">
                  <ReceiptText size={16} strokeWidth={1.8} aria-hidden="true" />
                </span>
                Total Tagihan
              </div>
              <strong className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {summary?.all ?? 0}
              </strong>
            </div>
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/70 bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="inline-grid size-8 flex-none place-items-center rounded-xl bg-rose-50 text-rose-600">
                  <XCircle size={16} strokeWidth={1.8} aria-hidden="true" />
                </span>
                Gagal
              </div>
              <strong className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {(summary?.failed ?? 0) + (summary?.refunded ?? 0)}
              </strong>
            </div>
          </>
        )}
      </section>

      <Table
        columns={columns}
        data={data ?? []}
        getRowId={(row) => String(row.id)}
        loading={loading}
        emptyMessage="Belum ada data pembayaran yang cocok."
        pagination={{
          pageIndex: page - 1,
          pageSize,
          rowCount: meta?.total ?? 0,
          label: "tagihan",
          onPageChange: (nextPageIndex) =>
            updateSearch(
              { page: nextPageIndex > 0 ? nextPageIndex + 1 : undefined },
              false,
            ),
        }}
      />

      {selected?.action === "detail" && (
        <PaymentDetailDrawer
          payment={selected.payment}
          isOwner={isOwner}
          retrying={retryMutation.isPending}
          onConfirm={(item) =>
            setSelected({ action: "confirm", payment: item })
          }
          onCancel={(item) => setSelected({ action: "cancel", payment: item })}
          onRetry={(item) => retryMutation.mutate({ id: item.id })}
          close={() => setSelected(undefined)}
        />
      )}

      {selected?.action === "confirm" && (
        <ConfirmPaymentDialog
          payment={selected.payment}
          close={() => setSelected(undefined)}
        />
      )}

      {selected?.action === "cancel" && (
        <CancelPaymentDialog
          payment={selected.payment}
          close={() => setSelected(undefined)}
        />
      )}
    </div>
  );
}
