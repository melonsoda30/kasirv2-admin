import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getRouteApi, Link, useNavigate, useParams } from "@tanstack/react-router";
import { CustomerDetailContent } from "../components/admin/CustomerDetailContent";
import { CustomerEditorDialog } from "../components/admin/customers/CustomerEditorDialog";
import { DeleteCustomerDialog } from "../components/admin/customers/DeleteCustomerDialog";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { ErrorToast } from "../components/ui/sonner";
import { adminRouteIds, paths } from "../routes";
import { customerDetailQuery } from "../state/customer-api";

const adminRoute = getRouteApi(adminRouteIds.layout);

export default function CustomerDetailPage() {
  const { admin } = adminRoute.useRouteContext();
  const canDelete = admin?.role === "owner";
  const navigate = useNavigate();
  const { id } = useParams({ from: adminRouteIds.customerDetail });
  const customerId = Number(id);
  const validId =
    /^\d+$/.test(id) && Number.isSafeInteger(customerId) && customerId > 0;
  const [dialog, setDialog] = useState<"edit" | "delete">();
  const result = useQuery({
    ...customerDetailQuery(customerId),
    enabled: validId,
  });

  return (
    <div className="grid min-w-0 gap-4">
      {!validId ? (
        <div>
          <ErrorToast error="ID pelanggan tidak valid." />
          <Button asChild variant="outline">
            <Link to={paths.customers}>Kembali ke daftar pelanggan</Link>
          </Button>
        </div>
      ) : result.isPending ? (
        <div
          role="status"
          className="grid grid-cols-1 gap-4 lg:grid-cols-12"
        >
          <span className="sr-only">Memuat detail pelanggan</span>
          <Skeleton className="h-56 rounded-2xl lg:col-span-8" />
          <div className="grid grid-cols-2 gap-4 lg:col-span-4">
            <Skeleton className="col-span-2 h-28 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="h-24 rounded-2xl" />
          </div>
          <Skeleton className="h-64 rounded-2xl lg:col-span-12" />
          <Skeleton className="h-48 rounded-2xl lg:col-span-12" />
        </div>
      ) : result.isError ? (
        <div>
          <ErrorToast
            error={result.error}
            title="Detail pelanggan gagal dimuat."
          />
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
        <>
          <CustomerDetailContent
            data={result.data}
            canDelete={canDelete}
            onEdit={() => setDialog("edit")}
            onDelete={() => setDialog("delete")}
          />
          {dialog === "edit" && (
            <CustomerEditorDialog
              customer={result.data.customer}
              close={() => setDialog(undefined)}
            />
          )}
          {dialog === "delete" && (
            <DeleteCustomerDialog
              customer={result.data.customer}
              close={() => setDialog(undefined)}
              onDeleted={() =>
                void navigate({ to: paths.customers, replace: true })
              }
            />
          )}
        </>
      )}
    </div>
  );
}
