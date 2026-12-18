import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Link } from "@tanstack/react-router";
import { EllipsisVertical, Eye, Pencil, Trash2 } from "lucide-react";
import { Badge } from "./Badge";
import { Table } from "./Table";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { ErrorToast } from "../ui/sonner";
import { customerStatusLabels } from "../../customers";
import { money, rupiah } from "../../data";
import { customersQuery, type Customer } from "../../state/customer-api";
import type { CustomerFilters as Filters } from "../../state/customer-filters";

function licenseCountLabel(customer: Customer) {
  return (
    rupiah.format(customer.license_active) +
    " lisensi aktif dari " +
    rupiah.format(customer.license_total)
  );
}

const baseColumns: ColumnDef<Customer>[] = [
  {
    accessorKey: "customer_code",
    header: "ID Pelanggan",
    meta: { cellProps: () => ({ className: "font-mono text-xs" }) },
  },
  {
    accessorKey: "company_name",
    header: "Pelanggan",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.company_name}</span>
    ),
  },
  {
    id: "email",
    header: "Email",
    accessorFn: (customer) => customer.email || "—",
  },
  {
    id: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge
        status={row.original.status}
        label={customerStatusLabels[row.original.status]}
      />
    ),
  },
  {
    id: "licenses",
    header: "Lisensi",
    meta: {
      cellProps: ({ row }) => ({ title: licenseCountLabel(row.original) }),
    },
    cell: ({ row: { original: customer } }) => (
      <>
        <span className="font-mono text-xs" aria-hidden="true">
          {rupiah.format(customer.license_active)} /{" "}
          {rupiah.format(customer.license_total)}
        </span>
        <span className="sr-only">{licenseCountLabel(customer)}</span>
      </>
    ),
  },
  {
    id: "paid",
    header: "Total Dibayar",
    accessorFn: (customer) =>
      customer.total_paid_text || money(customer.total_paid),
    meta: {
      headerClassName: "text-right",
      cellProps: () => ({ className: "text-right tabular-nums" }),
    },
  },
];

export function CustomersTable({
  filters,
  onPageChange,
  canDelete,
  onEdit,
  onDelete,
}: {
  filters: Filters;
  onPageChange: (page: number) => void;
  canDelete: boolean;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}) {
  const result = useQuery(customersQuery({ ...filters, q: filters.q.trim() }));
  const { data, meta } = result.data ?? {};
  const lastPage = meta
    ? Math.max(1, Math.ceil(meta.total / meta.per_page))
    : filters.page;
  const outOfRange = filters.page > lastPage;

  useEffect(() => {
    if (outOfRange) onPageChange(lastPage);
  }, [outOfRange, lastPage, onPageChange]);

  const actionsColumn: ColumnDef<Customer> = {
    id: "actions",
    header: "Aksi",
    meta: {
      headerClassName: "text-right",
      cellProps: () => ({ className: "text-right" }),
    },
    cell: ({ row: { original: customer } }) => (
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={"Aksi " + customer.company_name}
          >
            <EllipsisVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link
              to="/pelanggan/$id"
              params={{ id: String(customer.id) }}
            >
              <Eye aria-hidden="true" /> Detail Pelanggan
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => onEdit(customer)}>
            <Pencil aria-hidden="true" /> Edit Pelanggan
          </DropdownMenuItem>
          {canDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600 focus:text-red-600"
                onSelect={() => onDelete(customer)}
              >
                <Trash2 aria-hidden="true" /> Hapus Pelanggan
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    ),
  };

  const tableLoading = result.isPending || outOfRange;
  const fallbackPageSize =
    filters.pageSize === "all" ? 10 : filters.pageSize;

  return (
    <>
      {result.isError && (
        <div className="mb-4">
          <ErrorToast
            error={result.error}
            title="Daftar pelanggan gagal dimuat."
          />
          <Button
            variant="outline"
            disabled={result.isFetching}
            aria-label={
              result.isFetching ? "Memuat ulang daftar pelanggan" : undefined
            }
            onClick={() => void result.refetch()}
          >
            Coba lagi
          </Button>
        </div>
      )}
      {!result.isError && (
        <Table
          data={data ?? []}
          columns={[...baseColumns, actionsColumn]}
          getRowId={(row) => String(row.id)}
          loading={tableLoading}
          loadingLabel="Memuat daftar pelanggan"
          emptyMessage="Data pelanggan tidak ditemukan."
          pagination={{
            pageIndex: filters.page - 1,
            pageSize: meta?.per_page ?? fallbackPageSize,
            rowCount: meta?.total ?? 0,
            label: "Halaman pelanggan",
            onPageChange,
          }}
        />
      )}
    </>
  );
}
