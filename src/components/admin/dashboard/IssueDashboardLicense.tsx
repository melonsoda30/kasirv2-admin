import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { money } from "../../../data";
import { useAdminOutlet } from "../../../state/admin-outlet";
import {
  issueLicense,
  licenseCustomersQuery,
  licensePlansQuery,
} from "../../../state/dashboard-api";
import { Button } from "../../ui/button";
import { Combobox } from "../../ui/combobox";
import { Skeleton } from "../../ui/skeleton";
import { AdminFormDialog } from "../AdminFormDialog";
import { dashboardLicenseFormSchema } from "../admin-form-schemas";
import { FieldSkeleton } from "./FieldSkeleton";
import { useDashboardLicenseMutation } from "./use-dashboard-license-mutation";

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
    const read = (name: string) => String(form.get(name) ?? "").trim();
    const storeRef = read("store");
    const accountRef = read("account_ref");
    const accountName = read("account");
    const accountEmail = read("email");
    const notes = String(form.get("notes") ?? "").trim();
    issue.mutate(
      {
        customer_id: Number(customerId),
        plan_id: Number(form.get("plan")),
        account_role: role,
        auto_renew: form.has("auto_renew"),
        ...(storeRef && { store_ref: storeRef }),
        ...(accountRef && { account_ref: accountRef }),
        ...(accountName && { account_name: accountName }),
        ...(accountEmail && { account_email: accountEmail }),
        ...(notes && { notes }),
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
      <div className="grid gap-2">
        <label htmlFor="issue-customer">
          <span>
            Pelanggan{" "}
            <span className="text-red-600" aria-hidden="true">
              *
            </span>
          </span>
        </label>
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
        <div className="grid grid-cols-2 gap-4">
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
      <div className="grid gap-2">
        <label htmlFor="issue-plan">
          <span>
            Paket{" "}
            <span className="text-red-600" aria-hidden="true">
              *
            </span>
          </span>
        </label>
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
      <div className="grid gap-2">
        <label htmlFor="issue-role">
          <span>
            Jenis akun{" "}
            <span className="text-red-600" aria-hidden="true">
              *
            </span>
          </span>
        </label>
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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label>
          <span>
            Kode toko
            {role === "staff" && (
              <>
                {" "}
                <span className="text-red-600" aria-hidden="true">
                  *
                </span>
              </>
            )}
          </span>
          <input
            name="store"
            required={role === "staff"}
            readOnly={issue.isPending}
          />
        </label>
        <label>
          ID akun client
          <input name="account_ref" maxLength={100} readOnly={issue.isPending} />
        </label>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label>
          Nama akun
          <input name="account" maxLength={100} readOnly={issue.isPending} />
        </label>
        <label>
          Email akun
          <input name="email" type="email" readOnly={issue.isPending} />
        </label>
      </div>
      <label className="flex! items-center gap-2!">
        <input
          name="auto_renew"
          type="checkbox"
          value="1"
          className="size-4 accent-blue-600"
          defaultChecked
          disabled={issue.isPending}
        />
        Perpanjangan otomatis
      </label>
      <label>
        Catatan
        <textarea
          name="notes"
          rows={3}
          maxLength={5000}
          readOnly={issue.isPending}
        />
      </label>
      <p className="text-xs text-slate-600">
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
