import { useCallback, useEffect, useState } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { CustomerFilters } from "../components/admin/CustomerFilters";
import { CustomersTable } from "../components/admin/CustomersTable";
import { CustomerEditorDialog } from "../components/admin/customers/CustomerEditorDialog";
import { DeleteCustomerDialog } from "../components/admin/customers/DeleteCustomerDialog";
import { adminRouteIds } from "../routes";
import type { Customer } from "../state/customer-api";
import {
  readCustomerFilters,
  saveCustomerFilters,
  type CustomerFilters as Filters,
} from "../state/customer-filters";

const adminRoute = getRouteApi(adminRouteIds.layout);

export default function CustomersPage() {
  const { admin } = adminRoute.useRouteContext();
  const canDelete = admin?.role === "owner";
  const [filters, setFilters] = useState(readCustomerFilters);
  const [dialog, setDialog] = useState<
    | { kind: "create" }
    | { kind: "edit"; customer: Customer }
    | { kind: "delete"; customer: Customer }
  >();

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
      <CustomerFilters
        filters={filters}
        onChange={changeFilters}
        onAdd={() => setDialog({ kind: "create" })}
      />
      <CustomersTable
        filters={filters}
        onPageChange={setPage}
        canDelete={canDelete}
        onEdit={(customer) => setDialog({ kind: "edit", customer })}
        onDelete={(customer) => setDialog({ kind: "delete", customer })}
      />
      {dialog?.kind === "create" && (
        <CustomerEditorDialog close={() => setDialog(undefined)} />
      )}
      {dialog?.kind === "edit" && (
        <CustomerEditorDialog
          customer={dialog.customer}
          close={() => setDialog(undefined)}
        />
      )}
      {dialog?.kind === "delete" && (
        <DeleteCustomerDialog
          customer={dialog.customer}
          close={() => setDialog(undefined)}
        />
      )}
    </>
  );
}
