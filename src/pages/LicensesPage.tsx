import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getRouteApi,
  Link,
  useNavigate,
  useSearch,
} from "@tanstack/react-router";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Copy,
  EllipsisVertical,
  Eye,
  Pencil,
  Plus,
  RefreshCw,
  Shield,
} from "lucide-react";
import {
  Badge,
  Drawer,
  PageHeading,
  SearchInput,
  Table,
} from "../components/admin";
import { IssueDashboardLicense } from "../components/admin/DashboardLicenseDialogs";
import {
  LicenseActionDialog,
  type LicenseMutationAction,
} from "../components/admin/LicenseActionDialogs";
import {
  FilterContent,
  FilterField,
  FilterTrigger,
} from "../components/admin/Filter";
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
import { dateLabel, rupiah, statuses } from "../data";
import { licenseRoleFilters, statusFilters } from "../licenses";
import { adminRouteIds, paths } from "../routes";
import { useAdminOutlet } from "../state/admin-outlet";
import {
  defaultLicensePageSize,
  licensesQuery,
  type LicenseListItem,
} from "../state/license-api";
import { catalogPlansQuery } from "../state/product-api";
import type { LicenseSearch } from "../state/route-search";

const pageSizes = [5, 10, 25, 50, 100];
const adminRoute = getRouteApi(adminRouteIds.layout);

type LicenseAction = "detail" | LicenseMutationAction;

function expiry(license: LicenseListItem) {
  return license.status === "pending" ? null : license.expires_at;
}

function licenseDate(value: string | null) {
  return value ? dateLabel(value.slice(0, 10)) : "—";
}

function LicenseDetails({
  license,
  close,
  copy,
}: {
  license: LicenseListItem;
  close: () => void;
  copy: (value: string, source?: HTMLElement) => void;
}) {
  const fields = [
    [
      "Akun",
      [license.account_name, license.account_role_label]
        .filter(Boolean)
        .join(" · "),
    ],
    ["Email akun", license.account_email],
    ["ID akun", license.account_ref],
    [
      "Pelanggan",
      [license.company_name, license.customer_code].filter(Boolean).join(" · "),
    ],
    ["Email pelanggan", license.customer_email],
    ["Produk", license.product],
    ["Paket", [license.plan, license.plan_code].filter(Boolean).join(" · ")],
    ["Kuota akun", license.user_limit],
    [
      "Mulai berlaku",
      license.status === "pending" ? "—" : licenseDate(license.starts_at),
    ],
    ["Berlaku sampai", licenseDate(expiry(license))],
    ["Perpanjangan otomatis", license.auto_renew ? "Ya" : "Tidak"],
  ] as const;

  return (
    <Drawer title="Detail Lisensi" close={close}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-sm font-semibold">
          {license.license_key}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          type="button"
          aria-label="Salin kode lisensi"
          onClick={(event) => copy(license.license_key, event.currentTarget)}
        >
          <Copy aria-hidden="true" />
        </Button>
        <Badge
          status={license.status}
          label={license.status_label || statuses[license.status]}
        />
      </div>
      <dl className="grid gap-2.5 text-sm">
        {fields.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-3">
            <dt className="text-slate-500">{label}</dt>
            <dd className="min-w-0 text-right font-medium wrap-anywhere">
              {value || value === 0 ? value : "—"}
            </dd>
          </div>
        ))}
      </dl>
      {license.status === "pending" && (
        <p className="text-sm text-slate-600">
          Akun menunggu pelunasan tagihan dan belum aktif.
        </p>
      )}
    </Drawer>
  );
}
export default function LicensesPage() {
  const { copy } = useAdminOutlet();
  const { admin } = adminRoute.useRouteContext();
  const canRevoke = admin?.role === "owner";
  const canChangeStatus =
    canRevoke || admin?.role === "admin" || admin?.role === "support";
  const search = useSearch({ from: adminRouteIds.licenses });
  const navigate = useNavigate({ from: paths.licenses });
  const disclosure = useFilterDisclosure();
  const [selected, setSelected] = useState<{
    action: LicenseAction;
    license: LicenseListItem;
  }>();
  const [issueOpen, setIssueOpen] = useState(false);
  const result = useQuery(licensesQuery(search));
  const plans = useQuery(catalogPlansQuery);
  const { id } = disclosure;
  const { data, meta, summary } = result.data ?? {};
  const status = search.status ?? "all";
  const page = search.page ?? 1;
  const pageSize = search.per_page ?? defaultLicensePageSize;
  const lastPage = Math.max(1, meta?.total_pages ?? page);
  const outOfRange = !result.isPlaceholderData && page > lastPage;
  const loading = result.isPending || result.isPlaceholderData || outOfRange;
  const planValue = search.plan_id ? String(search.plan_id) : "";
  const planOptions = (plans.data ?? []).map((plan) => ({
    value: String(plan.id),
    label: [plan.name, plan.product_name].filter(Boolean).join(" · "),
  }));
  const planLabel = planOptions.find(
    (option) => option.value === planValue,
  )?.label;
  if (planValue && !planLabel)
    planOptions.push({ value: planValue, label: "Paket #" + planValue });

  useEffect(() => {
    if (!outOfRange) return;
    void navigate({
      search: (previous) => ({
        ...previous,
        page: lastPage === 1 ? undefined : lastPage,
      }),
      replace: true,
      resetScroll: false,
    });
  }, [lastPage, navigate, outOfRange]);

  function updateSearch(changes: LicenseSearch, replace = false) {
    void navigate({
      search: (previous) => ({ ...previous, ...changes }),
      replace,
      resetScroll: false,
    });
  }

  function changeFilters(
    changes: Omit<LicenseSearch, "page">,
    replace = false,
  ) {
    updateSearch({ ...changes, page: undefined }, replace);
  }

  const columns: ColumnDef<LicenseListItem>[] = [
    {
      id: "key",
      header: "Kode Lisensi",
      cell: ({ row: { original: license } }) => (
        <button
          type="button"
          className="cursor-pointer font-mono text-xs font-semibold text-blue-600 hover:underline"
          onClick={() => setSelected({ action: "detail", license })}
        >
          {license.license_key}
        </button>
      ),
    },
    {
      id: "account",
      header: "Akun",
      cell: ({ row: { original: license } }) => (
        <Link
          className="group/account inline-block text-left"
          to={paths.customerDetail}
          params={{ id: String(license.customer_id) }}
        >
          {license.account_name}
        </Link>
      ),
    },
    {
      id: "role",
      header: "Jenis Akun",
      cell: ({ row: { original: license } }) => (
        <>
          <div>{license.account_role_label || "—"}</div>
        </>
      ),
    },
    {
      id: "company_name",
      header: "Customer",
      cell: ({ row: { original: license } }) => (
        <>
          <div>{license.company_name || "—"}</div>
        </>
      ),
    },

    {
      id: "product",
      header: "produk",
      cell: ({ row: { original: license } }) => (
        <>
          <div>{license.product || "—"}</div>
        </>
      ),
    },
    {
      id: "plan",
      header: "Paket",
      cell: ({ row: { original: license } }) => (
        <>
          <div>{license.plan || "—"}</div>
        </>
      ),
    },

    {
      id: "expires",
      header: "Berlaku Sampai",
      accessorFn: (license) => licenseDate(expiry(license)),
    },
    {
      id: "status",
      header: "Status",
      cell: ({ row: { original: license } }) => (
        <Badge
          status={license.status}
          label={license.status_label || statuses[license.status]}
        />
      ),
    },
    {
      id: "actions",
      header: "Aksi",
      cell: ({ row: { original: license } }) => {
        const isRevoked = license.status === "revoked";
        return (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={"Aksi " + license.license_key}
              >
                <EllipsisVertical aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onSelect={() => setSelected({ action: "detail", license })}
              >
                <Eye aria-hidden="true" /> Detail Lisensi
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => setSelected({ action: "edit", license })}
              >
                <Pencil aria-hidden="true" /> Edit Lisensi
              </DropdownMenuItem>
              {!isRevoked && (
                <DropdownMenuItem
                  onSelect={() => setSelected({ action: "renew", license })}
                >
                  <RefreshCw aria-hidden="true" /> Perpanjang Lisensi
                </DropdownMenuItem>
              )}
              {!isRevoked && canChangeStatus && (
                <DropdownMenuItem
                  onSelect={() => setSelected({ action: "status", license })}
                >
                  <Shield aria-hidden="true" /> Ubah Status
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <>
      <PageHeading
        title="Lisensi"
        subtitle="Kelola seluruh lisensi yang pernah diterbitkan ke pelanggan"
      >
        <FilterTrigger {...disclosure} />
        <Button onClick={() => setIssueOpen(true)}>
          <Plus aria-hidden="true" /> Terbitkan Lisensi
        </Button>
      </PageHeading>
      <FilterContent
        id={id}
        open={disclosure.open}
        gridClassName="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
        pills={[
          {
            key: "q",
            label: "Pencarian",
            value: search.q?.trim() ?? "",
            onRemove: () => changeFilters({ q: undefined }),
          },
          {
            key: "plan",
            label: "Paket",
            value: planLabel ?? planValue,
            onRemove: () => changeFilters({ plan_id: undefined }),
          },
          {
            key: "role",
            label: "Jenis akun",
            value:
              licenseRoleFilters.find(
                ([key]) => key === search.account_role,
              )?.[1] ?? "",
            onRemove: () => changeFilters({ account_role: undefined }),
          },
          {
            key: "pageSize",
            label: "Per halaman",
            value: pageSize === defaultLicensePageSize ? "" : String(pageSize),
            onRemove: () => changeFilters({ per_page: undefined }),
          },
        ]}
      >
        <FilterField id={id + "-query"} label="Cari lisensi">
          <SearchInput
            id={id + "-query"}
            placeholder="Kode lisensi, pelanggan, atau akun"
            value={search.q ?? ""}
            onSearch={(value) => changeFilters({ q: value || undefined }, true)}
          />
        </FilterField>
        <FilterField id={id + "-plan"} label="Paket">
          <Combobox
            id={id + "-plan"}
            value={planValue}
            options={[{ value: "", label: "Semua paket" }, ...planOptions]}
            onValueChange={(value) =>
              changeFilters({ plan_id: value ? Number(value) : undefined })
            }
          />
          {plans.isError && (
            <Button
              type="button"
              size="xs"
              variant="outline"
              disabled={plans.isFetching}
              onClick={() => void plans.refetch()}
            >
              Muat ulang paket
            </Button>
          )}
        </FilterField>
        <FilterField id={id + "-role"} label="Jenis akun">
          <Combobox
            id={id + "-role"}
            value={search.account_role ?? "all"}
            options={licenseRoleFilters.map(([value, label]) => ({
              value,
              label,
            }))}
            onValueChange={(value) =>
              changeFilters({
                account_role:
                  value === "owner" || value === "staff" ? value : undefined,
              })
            }
          />
        </FilterField>
        <FilterField id={id + "-per-page"} label="Per halaman">
          <Combobox
            id={id + "-per-page"}
            value={String(pageSize)}
            options={[...new Set([...pageSizes, pageSize])]
              .sort((a, b) => a - b)
              .map((size) => ({
                value: String(size),
                label: String(size),
              }))}
            onValueChange={(value) => {
              if (value)
                changeFilters({
                  per_page:
                    Number(value) === defaultLicensePageSize
                      ? undefined
                      : Number(value),
                });
            }}
          />
        </FilterField>
      </FilterContent>
      <div
        role="group"
        aria-label="Status lisensi"
        className="mb-3 flex flex-wrap gap-2"
      >
        {statusFilters.map(([key, label]) => (
          <Button
            key={key}
            type="button"
            size="sm"
            variant={status === key ? "default" : "outline"}
            className="rounded-full"
            aria-pressed={status === key}
            onClick={() =>
              changeFilters({ status: key === "all" ? undefined : key })
            }
          >
            {label}
            {summary?.[key] !== undefined && (
              <span className="rounded-full bg-slate-500/15 px-1.5 text-xs tabular-nums">
                {rupiah.format(summary[key])}
              </span>
            )}
          </Button>
        ))}
      </div>

      {loading && (
        <div
          role="status"
          className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4"
        >
          <span className="sr-only">Memuat daftar lisensi</span>
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-9 w-full" />
          ))}
        </div>
      )}
      {result.isError && (
        <div className="mb-3">
          <ErrorToast
            error={result.error}
            title="Daftar lisensi gagal dimuat."
          />
          <Button
            variant="outline"
            disabled={result.isFetching}
            onClick={() => void result.refetch()}
          >
            Coba lagi
          </Button>
        </div>
      )}
      {!loading && data && meta && (
        <Table
          data={data}
          columns={columns}
          getRowId={(license) => String(license.id)}
          emptyMessage="Lisensi tidak ditemukan."
          pagination={{
            pageIndex: meta.page - 1,
            pageSize: meta.per_page,
            rowCount: meta.total,
            label: "Halaman lisensi",
            onPageChange: (next) =>
              updateSearch({ page: next === 1 ? undefined : next }),
          }}
          footer={
            <span>
              {data.length
                ? "Menampilkan " +
                  rupiah.format((meta.page - 1) * meta.per_page + 1) +
                  "–" +
                  rupiah.format((meta.page - 1) * meta.per_page + data.length) +
                  " dari " +
                  rupiah.format(meta.total) +
                  " lisensi"
                : "0 lisensi"}
            </span>
          }
        />
      )}
      {selected?.action === "detail" && (
        <LicenseDetails
          license={selected.license}
          close={() => setSelected(undefined)}
          copy={copy}
        />
      )}
      {selected && selected.action !== "detail" && (
        <LicenseActionDialog
          action={selected.action}
          license={selected.license}
          canRevoke={canRevoke}
          close={() => setSelected(undefined)}
        />
      )}
      {issueOpen && <IssueDashboardLicense close={() => setIssueOpen(false)} />}
    </>
  );
}
