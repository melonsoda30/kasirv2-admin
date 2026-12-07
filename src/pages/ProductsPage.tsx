import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpRight, Plus } from "lucide-react";
import { Tabs } from "radix-ui";
import { PageHeading, Table } from "../components/admin";
import {
  CatalogEditor,
  type CatalogTarget,
} from "../components/admin/CatalogEditor";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { money, rupiah } from "../data";
import { adminRouteIds } from "../routes";
import {
  planDuration,
  plansQuery,
  productsQuery,
  type PlanListItem,
} from "../state/product-api";

const adminRoute = getRouteApi(adminRouteIds.layout);
const planColumns: ColumnDef<PlanListItem>[] = [
  {
    id: "name",
    header: "Paket",
    cell: ({ row: { original } }) => (
      <div className="grid gap-0.5">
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
  { accessorKey: "device_limit", header: "Perangkat" },
  { accessorKey: "user_limit", header: "Akun Owner" },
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
      <StatusLabel active={row.original.status === "active"} />
    ),
  },
];

function StatusLabel({ active }: { active: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-slate-600">
      <span aria-hidden="true" className={active ? "size-1.5 rounded-full bg-emerald-600" : "size-1.5 rounded-full bg-slate-400"} />
      {active ? "Aktif" : "Nonaktif"}
    </span>
  );
}

function CatalogLoading({ label }: { label: string }) {
  return (
    <div role="status" className="grid gap-2">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-10" />
      <Skeleton className="h-10" />
      <Skeleton className="h-10" />
    </div>
  );
}

function CatalogError({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 text-sm">
      <p>{error.message}</p>
      <Button size="sm" variant="outline" onClick={retry}>
        Coba lagi
      </Button>
    </div>
  );
}

export default function ProductsPage() {
  const { admin } = adminRoute.useRouteContext();
  const canManage = admin?.role === "owner";
  const [selectedId, setSelectedId] = useState<number>();
  const [target, setTarget] = useState<CatalogTarget>();
  const products = useQuery(productsQuery);
  const productList = products.data ?? [];
  const activeProduct =
    productList.find((product) => product.id === selectedId) ?? productList[0];
  const plans = useQuery({
    ...plansQuery(activeProduct?.id ?? 0),
    enabled: activeProduct !== undefined,
  });
  const planAction: ColumnDef<PlanListItem> = {
    id: "actions",
    header: "Aksi",
    cell: ({ row }) => (
      <Button
        size="sm"
        variant="ghost"
        onClick={() => setTarget({ kind: "plan", id: row.original.id })}
        aria-label={"Detail " + row.original.name}
      >
        Detail
        <ArrowUpRight aria-hidden="true" />
      </Button>
    ),
  };

  return (
    <div className="min-w-0">
      <PageHeading title="Produk & Paket">
        {canManage && (
          <Button size="sm" onClick={() => setTarget({ kind: "product" })}>
            <Plus aria-hidden="true" />
            Tambah Produk
          </Button>
        )}
      </PageHeading>
      {products.isPending ? (
        <CatalogLoading label="Memuat produk" />
      ) : products.isError ? (
        <CatalogError
          error={products.error}
          retry={() => void products.refetch()}
        />
      ) : !activeProduct ? (
        <p className="border-t border-slate-200 py-8 text-sm text-slate-500">Belum ada produk.</p>
      ) : (
        <Tabs.Root
          value={String(activeProduct.id)}
          onValueChange={(value) => setSelectedId(Number(value))}
          activationMode="manual"
          className="min-w-0"
        >
          <Tabs.List
            aria-label="Produk"
            className="flex gap-5 overflow-x-auto border-b border-slate-200"
          >
            {productList.map((product) => (
              <Tabs.Trigger
                key={product.id}
                value={String(product.id)}
                className="shrink-0 border-b-2 border-transparent px-1 py-2.5 text-sm font-medium text-slate-500 hover:text-slate-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 data-[state=active]:border-slate-900 data-[state=active]:text-slate-900"
              >
                {product.name}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {productList.map((product) => (
            <Tabs.Content
              key={product.id}
              value={String(product.id)}
              className="min-w-0"
            >
              {product.id === activeProduct.id && (
                <>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-4 text-sm">
                    <span className="font-mono text-xs text-slate-700">{product.code}</span>
                    <StatusLabel active={product.status === "active"} />
                    {product.description && (
                      <p className="min-w-0 wrap-anywhere text-slate-600">{product.description}</p>
                    )}
                  </div>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <h2 className="text-sm font-semibold text-slate-900">
                      Paket <span className="ml-1 font-normal tabular-nums text-slate-500">{product.plan_count}</span>
                    </h2>
                    {canManage && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            setTarget({ kind: "product", product })
                          }
                        >
                          Ubah Produk
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setTarget({ kind: "plan", productId: product.id })
                          }
                        >
                          <Plus aria-hidden="true" />
                          Tambah Paket
                        </Button>
                      </div>
                    )}
                  </div>
                  {plans.isPending ? (
                    <CatalogLoading label="Memuat paket" />
                  ) : plans.isError ? (
                    <CatalogError
                      error={plans.error}
                      retry={() => void plans.refetch()}
                    />
                  ) : (
                    <Table
                      className="rounded-md shadow-none"
                      data={plans.data}
                      columns={[...planColumns, planAction]}
                      getRowId={(row) => String(row.id)}
                      emptyMessage="Belum ada paket untuk produk ini."
                    />
                  )}
                </>
              )}
            </Tabs.Content>
          ))}
        </Tabs.Root>
      )}
      {target && (
        <CatalogEditor
          target={target}
          products={productList}
          canManage={canManage}
          close={() => setTarget(undefined)}
        />
      )}
    </div>
  );
}
