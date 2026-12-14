import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import {
  ChevronDown,
  LayoutGrid,
  Pencil,
  Plus,
  ReceiptText,
  Table2,
} from "lucide-react";
import { Table } from "../Table";
import type { CatalogTarget } from "../CatalogEditor";
import { Button } from "../../ui/button";
import { money, rupiah } from "../../../data";
import {
  planDuration,
  plansQuery,
  type PlanListItem,
  type Product,
} from "../../../state/product-api";
import { CatalogError } from "./CatalogError";
import { CatalogLoading } from "./CatalogLoading";
import { PlanCards } from "./PlanCards";
import { ProductStatusBadge } from "./ProductStatusBadge";

const planColumns: ColumnDef<PlanListItem>[] = [
  {
    id: "name",
    header: "Paket",
    cell: ({ row: { original } }) => (
      <div className="grid gap-2">
        <span className="font-medium text-slate-900">{original.name}</span>
        <div className="flex items-baseline gap-2 text-xs text-slate-500">
          <span className="font-mono">{original.code}</span>
          {original.badge && <span>{original.badge}</span>}
        </div>
      </div>
    ),
  },
  {
    id: "price",
    header: "Harga per Akun",
    cell: ({ row: { original } }) => (
      <div className="tabular-nums">
        <div className="font-medium">
          {original.price_text || money(original.price)} /{" "}
          {planDuration(original)} bulan
        </div>
        <div className="text-xs text-slate-500">
          {original.price_per_month_text || money(original.price_per_month)} /
          bulan
        </div>
      </div>
    ),
  },
  { accessorKey: "user_limit", header: "Kuota Akun" },
  {
    id: "sold",
    header: "Lisensi Aktif / Total",
    accessorFn: (row) =>
      rupiah.format(row.sold_active) + " / " + rupiah.format(row.sold_total),
    meta: { cellProps: () => ({ className: "tabular-nums" }) },
  },
  {
    id: "mrr",
    header: "Kontribusi MRR",
    accessorFn: (row) => row.mrr_text || money(row.mrr),
    meta: {
      headerClassName: "text-right",
      cellProps: () => ({ className: "text-right tabular-nums" }),
    },
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => (
      <ProductStatusBadge active={row.original.status === "active"} />
    ),
  },
];

export function ProductCard({
  product,
  canManage,
  openEditor,
}: {
  product: Product;
  canManage: boolean;
  openEditor: (target: CatalogTarget) => void;
}) {
  const headingId = useId();
  const plansId = useId();
  const [expanded, setExpanded] = useState(true);
  const [view, setView] = useState<"cards" | "table">("cards");
  const plans = useQuery({
    ...plansQuery(product.id),
    enabled: expanded,
  });

  function openPlan(id: number) {
    openEditor({ kind: "plan", id });
  }

  const planAction: ColumnDef<PlanListItem> = {
    id: "actions",
    header: "Aksi",
    cell: ({ row }) => (
      <Button
        size="sm"
        variant="ghost"
        onClick={() => openPlan(row.original.id)}
        aria-label={"Edit " + row.original.name}
      >
        <Pencil aria-hidden="true" />
        Edit
      </Button>
    ),
  };

  return (
    <section
      aria-labelledby={headingId}
      className="min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <header className="flex items-start justify-between gap-4 p-4 sm:p-6">
        <div className="flex min-w-0 items-start gap-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700 sm:size-11">
            <ReceiptText className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
              <h2
                id={headingId}
                className="text-lg font-semibold tracking-tight wrap-anywhere text-slate-950"
              >
                {product.name}
              </h2>
              <ProductStatusBadge active={product.status === "active"} />
            </div>
            {product.description && (
              <p className="mt-2 text-sm wrap-anywhere text-slate-600">
                {product.description}
              </p>
            )}
            <p className="mt-2 font-mono text-xs wrap-anywhere text-slate-500">
              {product.code}
            </p>
          </div>
        </div>
        {canManage && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => openEditor({ kind: "product", product })}
            aria-label={`Edit produk ${product.name}`}
          >
            <Pencil aria-hidden="true" />
            <span className="max-sm:sr-only">Edit Produk</span>
          </Button>
        )}
      </header>

      <div className="rounded-b-2xl border-t border-slate-200 bg-slate-50 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            size="sm"
            variant="ghost"
            className="-ml-2 hover:bg-slate-200"
            aria-expanded={expanded}
            aria-controls={plansId}
            onClick={() => setExpanded(!expanded)}
          >
            <ChevronDown
              aria-hidden="true"
              className={expanded ? "rotate-180" : undefined}
            />
            Paket
            <span className="inline-flex h-6 items-center rounded-full bg-slate-200 px-2 text-xs text-slate-700 tabular-nums">
              {rupiah.format(product.plan_count)}
            </span>
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            {expanded && (
              <div
                role="group"
                aria-label="Tampilan paket"
                className="flex gap-2 rounded-lg border border-slate-200 bg-white p-2"
              >
                <Button
                  size="xs"
                  variant={view === "cards" ? "secondary" : "ghost"}
                  aria-pressed={view === "cards"}
                  onClick={() => setView("cards")}
                >
                  <LayoutGrid aria-hidden="true" />
                </Button>
                <Button
                  size="xs"
                  variant={view === "table" ? "secondary" : "ghost"}
                  aria-pressed={view === "table"}
                  onClick={() => setView("table")}
                >
                  <Table2 aria-hidden="true" />
                </Button>
              </div>
            )}
            {canManage && (
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  openEditor({ kind: "plan", productId: product.id })
                }
              >
                <Plus aria-hidden="true" />
                Tambah Paket
              </Button>
            )}
          </div>
        </div>
        <div
          id={plansId}
          hidden={!expanded}
          className="@container mt-4 min-w-0"
        >
          {expanded &&
            (plans.isError ? (
              <CatalogError
                error={plans.error}
                retry={() => void plans.refetch()}
              />
            ) : view === "table" ? (
              <Table
                className="shadow-none"
                data={plans.data ?? []}
                columns={[...planColumns, planAction]}
                getRowId={(row) => String(row.id)}
                loading={plans.isPending}
                loadingRows={3}
                loadingLabel="Memuat paket"
                emptyMessage="Belum ada paket untuk produk ini."
              />
            ) : plans.isPending ? (
              <CatalogLoading label="Memuat paket" />
            ) : plans.data.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500">
                Belum ada paket untuk produk ini.
              </p>
            ) : (
              <PlanCards plans={plans.data} openPlan={openPlan} />
            ))}
        </div>
      </div>
    </section>
  );
}
