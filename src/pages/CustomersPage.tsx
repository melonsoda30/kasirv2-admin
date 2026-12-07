import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { Badge, Table } from "../components/admin";
import { CustomerFilters } from "../components/admin/CustomerFilters";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { customerStatusLabels } from "../customers";
import { money, rupiah } from "../data";
import { customersQuery, type Customer } from "../state/customer-api";
import {
  readCustomerFilters,
  saveCustomerFilters,
  type CustomerFilters as Filters,
} from "../state/customer-filters";
import { Eye } from "lucide-react";
import { Link } from "@tanstack/react-router";

function licenseCountLabel(customer: Customer) {
  return (
    rupiah.format(customer.license_active) +
    " lisensi aktif dari " +
    rupiah.format(customer.license_total)
  );
}

const columns: ColumnDef<Customer>[] = [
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
      <Badge label={customerStatusLabels[row.original.status]} />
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
  {
    id: "actions",
    header: "",
    meta: {
      cellProps: () => ({ className: "text-right" }),
    },
    cell: ({ row }) => (
      <Button variant="outline" size="sm" asChild>
        <Link
          to="/pelanggan/$id"
          params={{ id: String(row.original.id) }}
          aria-label="Detail pelanggan"
        >
          <Eye size={16} aria-hidden="true" />
        </Link>
      </Button>
    ),
  },
];

export default function CustomersPage() {
  const [filters, setFilters] = useState(readCustomerFilters);

  useEffect(() => {
    saveCustomerFilters(filters);
  }, [filters]);

  const setPage = useCallback((page: number) => {
    setFilters((current) =>
      current.page === page ? current : { ...current, page },
    );
  }, []);

  function changeFilters(changes: Partial<Omit<Filters, "page">>) {
    setFilters((current) => ({ ...current, ...changes, page: 1 }));
  }

  return (
    <>
      <CustomerFilters filters={filters} onChange={changeFilters} />
      <CustomersTable filters={filters} onPageChange={setPage} />
    </>
  );
}

function CustomersTable({
  filters,
  onPageChange,
}: {
  filters: Filters;
  onPageChange: (page: number) => void;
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

  if (result.isPending || outOfRange) {
    return (
      <div
        role="status"
        className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4"
      >
        <span className="sr-only">Memuat daftar pelanggan</span>
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-9 w-full" />
        ))}
      </div>
    );
  }

  return (
    <>
      {result.isError && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
        >
          <div>
            <strong>Daftar pelanggan gagal dimuat.</strong>
            <p className="text-slate-600">{result.error.message}</p>
          </div>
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
      {data && meta && (
        <Table
          data={data}
          columns={columns}
          getRowId={(row) => String(row.id)}
          emptyMessage="Data pelanggan tidak ditemukan."
          pagination={{
            pageIndex: filters.page - 1,
            pageSize: meta.per_page,
            rowCount: meta.total,
            label: "Halaman pelanggan",
            onPageChange,
          }}
        />
      )}
    </>
  );
}
