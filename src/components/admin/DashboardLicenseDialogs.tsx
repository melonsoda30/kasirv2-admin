import { Button } from "../ui/button";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { dateLabel, money } from "../../data";
import { useAdminOutlet } from "../../state/admin-outlet";
import {
  dashboardKey,
  issueLicense,
  licenseCustomersQuery,
  licensePlansQuery,
  type ExpiringLicense,
} from "../../state/dashboard-api";
import { licenseListKey, renewLicense } from "../../state/license-api";
import { AdminFormDialog } from "./AdminFormDialog";
import { dashboardLicenseFormSchema } from "./admin-form-schemas";
import { Combobox } from "../ui/combobox";
import { Skeleton } from "../ui/skeleton";

function useDashboardLicenseMutation<T, R>(
  mutationFn: (variables: T) => Promise<R>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: dashboardKey });
      void queryClient.invalidateQueries({ queryKey: licenseListKey });
    },
  });
}

function FieldSkeleton({ label }: { label: string }) {
  return (
    <span role="status">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-9 w-full" />
    </span>
  );
}

export function IssueDashboardLicense({ close }: { close: () => void }) {
  const { notify } = useAdminOutlet();
  const [customerSearch, setCustomerSearch] = useState("");
  const [page, setPage] = useState(1);
  const [customerId, setCustomerId] = useState("");
  const [role, setRole] = useState<"owner" | "staff">("owner");
  const customers = useQuery(
    licenseCustomersQuery(customerSearch.trim(), page),
  );
  const plans = useQuery(licensePlansQuery);
  const issue = useDashboardLicenseMutation(issueLicense);
  const optionsError = customers.error ?? plans.error;
  const optionsFetching = customers.isFetching || plans.isFetching;
  const rows = customers.data?.data ?? [];
  const ready = !!customerId && !!plans.data?.length && !optionsError;

  function submit(form: FormData) {
    const field = (name: string) => String(form.get(name) ?? "").trim();
    issue.mutate(
      {
        customer_id: Number(customerId),
        plan_id: Number(form.get("plan")),
        account_role: role,
        account_name: field("account"),
        account_email: field("email"),
        store_ref: field("store"),
      },
      {
        onSuccess: ({ data }) => {
          notify("Lisensi " + data.license_key + " berhasil diterbitkan.");
          close();
        },
      },
    );
  }

  function changePage(next: number) {
    setPage(next);
    setCustomerId("");
  }

  return (
    <AdminFormDialog
      title="Terbitkan Lisensi"
      close={close}
      action="Terbitkan"
      submit={ready ? submit : undefined}
      schema={dashboardLicenseFormSchema}
      pending={issue.isPending}
      error={issue.error ?? optionsError ?? undefined}
    >
      <label>
        Cari pelanggan
        <input
          type="search"
          value={customerSearch}
          disabled={issue.isPending}
          onChange={(event) => {
            setCustomerSearch(event.target.value);
            changePage(1);
          }}
        />
      </label>
      <div className="grid gap-1">
        <label htmlFor="issue-customer">Pelanggan</label>
        {customers.isPending ? (
          <FieldSkeleton label="Memuat pelanggan" />
        ) : (
          <Combobox
            id="issue-customer"
            name="customer_id"
            value={customerId}
            onValueChange={setCustomerId}
            disabled={issue.isPending || !rows.length}
            required
            placeholder={
              rows.length
                ? "Pilih pelanggan"
                : "Pelanggan aktif tidak ditemukan"
            }
            options={rows.map((row) => ({
              value: String(row.id),
              label: row.company_name,
            }))}
          />
        )}
      </div>
      {(page > 1 || (customers.data?.meta?.total_pages ?? 0) > page) && (
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            type="button"
            disabled={page === 1 || issue.isPending}
            onClick={() => changePage(page - 1)}
          >
            Sebelumnya
          </Button>
          <Button
            variant="outline"
            type="button"
            disabled={
              page >= (customers.data?.meta?.total_pages ?? 0) ||
              issue.isPending
            }
            onClick={() => changePage(page + 1)}
          >
            Berikutnya
          </Button>
        </div>
      )}
      <div className="grid gap-1">
        <label htmlFor="issue-plan">Paket</label>
        {plans.isPending ? (
          <FieldSkeleton label="Memuat paket" />
        ) : (
          <Combobox
            id="issue-plan"
            name="plan"
            defaultValue=""
            required
            disabled={issue.isPending || !plans.data?.length}
            placeholder={
              plans.data?.length ? "Pilih paket" : "Paket aktif tidak tersedia"
            }
            options={(plans.data ?? []).map((plan) => ({
              value: String(plan.id),
              label:
                plan.product_name +
                " · " +
                plan.name +
                " · " +
                money(plan.price),
            }))}
          />
        )}
      </div>
      <div className="grid gap-1">
        <label htmlFor="issue-role">Jenis akun</label>
        <Combobox
          id="issue-role"
          name="account_role"
          value={role}
          disabled={issue.isPending}
          options={[
            { value: "owner", label: "Pemilik" },
            { value: "staff", label: "Staf" },
          ]}
          onValueChange={(value) => {
            if (value === "owner" || value === "staff") setRole(value);
          }}
        />
      </div>
      <label>
        Nama akun
        <input
          name="account"
          required
          maxLength={100}
          readOnly={issue.isPending}
        />
      </label>
      <label>
        Email akun
        <input name="email" type="email" required readOnly={issue.isPending} />
      </label>
      <label>
        {role === "staff" ? "Kode toko" : "Kode toko (opsional)"}
        <input
          name="store"
          required={role === "staff"}
          readOnly={issue.isPending}
        />
      </label>
      <p className="text-slate-600">
        Lisensi langsung aktif. Terbitkan setelah pembayaran diterima di luar
        sistem.
      </p>
      {optionsError && (
        <Button
          variant="outline"
          type="button"
          disabled={optionsFetching}
          aria-label={optionsFetching ? "Memuat ulang pilihan" : undefined}
          onClick={() => {
            if (customers.isError) void customers.refetch();
            if (plans.isError) void plans.refetch();
          }}
        >
          {optionsFetching ? <Skeleton className="h-4 w-16" /> : "Coba lagi"}
        </Button>
      )}
    </AdminFormDialog>
  );
}

export function RenewDashboardLicense({
  license,
  close,
}: {
  license: ExpiringLicense;
  close: () => void;
}) {
  const { notify } = useAdminOutlet();
  const renew = useDashboardLicenseMutation(renewLicense);

  return (
    <AdminFormDialog
      title="Perpanjang Lisensi"
      close={close}
      action="Perpanjang"
      compact
      pending={renew.isPending}
      error={renew.error ?? undefined}
      submit={() =>
        renew.mutate({ id: license.id }, {
          onSuccess: ({ data }) => {
            notify(
              "Lisensi diperpanjang hingga " + dateLabel(data.expires_at) + ".",
            );
            close();
          },
        })
      }
    >
      <p>
        <strong>{license.company_name}</strong> ·{" "}
        <span className="font-mono text-xs">{license.license_key}</span>
      </p>
      <p>
        Masa berlaku saat ini hingga {dateLabel(license.expires_at)}. Lisensi
        akan diperpanjang sesuai durasi paket {license.plan}.
      </p>
    </AdminFormDialog>
  );
}
