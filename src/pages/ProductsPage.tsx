import { useEffect, useId, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Pencil,
  Plus,
  ReceiptText,
  Table2,
} from "lucide-react";
import { PageHeading, Table } from "../components/admin";
import {
  CatalogEditor,
  type CatalogTarget,
} from "../components/admin/CatalogEditor";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { ErrorToast } from "../components/ui/sonner";
import { money, rupiah } from "../data";
import { adminRouteIds } from "../routes";
import {
  planDuration,
  plansQuery,
  productsQuery,
  type PlanListItem,
  type Product,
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
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${
        active
          ? "bg-emerald-50 text-emerald-700"
          : "bg-slate-100 text-slate-600"
      }`}
    >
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
    <>
      <ErrorToast error={error} title="Katalog gagal dimuat." />
      <Button size="sm" variant="outline" onClick={retry}>
        Coba lagi
      </Button>
    </>
  );
}

function PlanCard({ plan, open }: { plan: PlanListItem; open: () => void }) {
  const features = (
    Array.isArray(plan.features)
      ? plan.features
      : (plan.features ?? "").split(/\r?\n/)
  )
    .map((feature) => feature.trim())
    .filter(Boolean);
  const included = [
    rupiah.format(plan.device_limit) + " perangkat",
    rupiah.format(plan.user_limit) + " akun owner",
    ...features,
  ];

  return (
    <article className="flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        <StatusLabel active={plan.status === "active"} />
        {plan.badge && (
          <span className="max-w-full rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium wrap-anywhere text-blue-700">
            {plan.badge}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-baseline gap-x-1.5">
        <span className="text-xl font-semibold tracking-tight wrap-anywhere text-slate-950 tabular-nums">
          {plan.price_text || money(plan.price)}
        </span>
        <span className="text-xs text-slate-500">
          / {planDuration(plan)} bulan
        </span>
      </div>
      {planDuration(plan) > 1 && (
        <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
          {plan.price_per_month_text || money(plan.price_per_month)} / bulan
        </p>
      )}
      <h4 className="mt-3 text-sm font-semibold wrap-anywhere text-slate-900">
        {plan.name}
      </h4>
      <p className="mt-0.5 font-mono text-xs wrap-anywhere text-slate-500">
        {plan.code}
      </p>
      <ul className="my-4 space-y-2 text-sm text-slate-600">
        {included.map((feature, index) => (
          <li key={index} className="flex items-start gap-2 wrap-anywhere">
            <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-700">
              <Check className="size-2.5" aria-hidden="true" />
            </span>
            <span className="min-w-0">{feature}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-auto space-y-2 border-t border-slate-100 pt-3 text-xs tabular-nums">
        <div className="flex flex-wrap justify-between gap-x-2 gap-y-0.5">
          <dt className="text-slate-500">Lisensi aktif / total</dt>
          <dd className="font-medium text-slate-900">
            {rupiah.format(plan.sold_active)} / {rupiah.format(plan.sold_total)}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-2 gap-y-0.5">
          <dt className="text-slate-500">Kontribusi MRR</dt>
          <dd className="font-medium wrap-anywhere text-slate-900">
            {plan.mrr_text || money(plan.mrr)}
          </dd>
        </div>
      </dl>
      <Button
        size="sm"
        variant="outline"
        className="mt-4 w-full"
        onClick={open}
        aria-label={`Edit ${plan.name}`}
      >
        {" "}
        <Pencil aria-hidden="true" />
        Edit Paket
      </Button>
    </article>
  );
}

function PlanCards({
  plans,
  openPlan,
}: {
  plans: PlanListItem[];
  openPlan: (id: number) => void;
}) {
  const listId = useId();
  const list = useRef<HTMLUListElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const viewport = list.current;
    if (!viewport) return;

    function updateScrollButtons() {
      if (!viewport) return;
      setCanScrollLeft(viewport.scrollLeft > 1);
      setCanScrollRight(
        viewport.scrollWidth - viewport.clientWidth - viewport.scrollLeft > 1,
      );
    }

    const observer = new ResizeObserver(updateScrollButtons);
    observer.observe(viewport);
    viewport.addEventListener("scroll", updateScrollButtons, { passive: true });
    return () => {
      observer.disconnect();
      viewport.removeEventListener("scroll", updateScrollButtons);
    };
  }, [plans.length]);

  function scroll(direction: number) {
    const viewport = list.current;
    if (!viewport) return;
    const gap = Number.parseFloat(getComputedStyle(viewport).columnGap);
    viewport.scrollBy({ left: direction * (viewport.clientWidth + gap) });
  }

  return (
    <>
      <ul
        ref={list}
        id={listId}
        aria-label="Daftar kartu paket"
        tabIndex={canScrollLeft || canScrollRight ? 0 : undefined}
        className="grid auto-cols-[100%] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain snap-x snap-mandatory pb-2 @min-[30rem]:auto-cols-[calc((100%-0.75rem)/2)] @min-[44rem]:auto-cols-[calc((100%-1.5rem)/3)] @min-[57rem]:auto-cols-[calc((100%-2.25rem)/4)] focus-visible:outline-2 focus-visible:outline-blue-600 motion-safe:scroll-smooth"
      >
        {plans.map((plan) => (
          <li key={plan.id} className="min-w-0 snap-start">
            <PlanCard plan={plan} open={() => openPlan(plan.id)} />
          </li>
        ))}
      </ul>
      {(canScrollLeft || canScrollRight) && (
        <div className="mt-1 flex justify-end gap-2">
          <Button
            size="icon-sm"
            variant="outline"
            disabled={!canScrollLeft}
            onClick={() => scroll(-1)}
            aria-controls={listId}
            aria-label="Paket sebelumnya"
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button
            size="icon-sm"
            variant="outline"
            disabled={!canScrollRight}
            onClick={() => scroll(1)}
            aria-controls={listId}
            aria-label="Paket berikutnya"
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}
    </>
  );
}

function ProductCard({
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
        {" "}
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
      <header className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="flex min-w-0 items-start gap-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700 sm:size-11">
            <ReceiptText className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h2
                id={headingId}
                className="text-lg font-semibold tracking-tight wrap-anywhere text-slate-950"
              >
                {product.name}
              </h2>
              <StatusLabel active={product.status === "active"} />
            </div>
            {product.description && (
              <p className="mt-1 text-sm wrap-anywhere text-slate-600">
                {product.description}
              </p>
            )}
            <p className="mt-1 font-mono text-xs wrap-anywhere text-slate-500">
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

      <div className="rounded-b-2xl border-t border-slate-200 bg-slate-50 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Button
            size="sm"
            variant="ghost"
            className="-ml-2.5 hover:bg-slate-200"
            aria-expanded={expanded}
            aria-controls={plansId}
            onClick={() => setExpanded(!expanded)}
          >
            <ChevronDown
              aria-hidden="true"
              className={expanded ? "rotate-180" : undefined}
            />
            Paket
            <span className="rounded-full bg-slate-200 px-1.5 text-xs text-slate-700 tabular-nums">
              {rupiah.format(product.plan_count)}
            </span>
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            {expanded && (
              <div
                role="group"
                aria-label="Tampilan paket"
                className="flex gap-0.5 rounded-lg border border-slate-200 bg-white p-0.75"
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
          className="@container mt-3.5 min-w-0"
        >
          {expanded &&
            (plans.isPending ? (
              <CatalogLoading label="Memuat paket" />
            ) : plans.isError ? (
              <CatalogError
                error={plans.error}
                retry={() => void plans.refetch()}
              />
            ) : plans.data.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500">
                Belum ada paket untuk produk ini.
              </p>
            ) : view === "cards" ? (
              <PlanCards plans={plans.data} openPlan={openPlan} />
            ) : (
              <Table
                className="shadow-none"
                data={plans.data}
                columns={[...planColumns, planAction]}
                getRowId={(row) => String(row.id)}
              />
            ))}
        </div>
      </div>
    </section>
  );
}

export default function ProductsPage() {
  const { admin } = adminRoute.useRouteContext();
  const canManage = admin?.role === "owner";
  const [target, setTarget] = useState<CatalogTarget>();
  const products = useQuery(productsQuery);
  const productList = products.data ?? [];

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
      ) : productList.length === 0 ? (
        <p className="border-t border-slate-200 py-8 text-sm text-slate-500">
          Belum ada produk.
        </p>
      ) : (
        <div className="grid min-w-0 gap-5">
          {productList.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              canManage={canManage}
              openEditor={setTarget}
            />
          ))}
        </div>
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
