import { useId, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { dateLabel, money } from "../../data";
import { useAdminOutlet } from "../../state/admin-outlet";
import { dashboardKey } from "../../state/dashboard-api";
import {
  licenseListKey,
  licensePaymentMethods,
  renewLicense,
  setLicenseStatus,
  updateLicense,
  type LicenseListItem,
  type ManualLicenseStatus,
} from "../../state/license-api";
import {
  catalogKey,
  planDuration,
  plansQuery,
  productsQuery,
} from "../../state/product-api";
import { Button } from "../ui/button";
import { Combobox } from "../ui/combobox";
import { AdminFormDialog } from "./AdminFormDialog";
import { numberInput } from "./admin-form-schemas";

export type LicenseMutationAction = "edit" | "renew" | "status";

type DialogProps = {
  license: LicenseListItem;
  close: () => void;
};

const manualStatuses = [
  { value: "active", label: "Aktif" },
  { value: "suspended", label: "Ditangguhkan" },
  { value: "revoked", label: "Dicabut permanen" },
] satisfies { value: ManualLicenseStatus; label: string }[];

const methodLabels = {
  transfer: "Transfer bank",
  va: "Virtual account",
  qris: "QRIS",
  card: "Kartu",
  manual: "Manual",
};

const paymentMethod = z.enum(licensePaymentMethods, {
  error: "Pilih metode pembayaran.",
});
const durationInput = z.literal("").or(numberInput("Durasi", 1));
const amountInput = z
  .literal("")
  .or(numberInput("Nominal pembayaran", 0, Number.MAX_SAFE_INTEGER, false));
const paymentNote = z
  .string()
  .max(255, "Catatan pembayaran maksimal 255 karakter.");
const statusReason = z.string().max(255, "Alasan maksimal 255 karakter.");

function field(form: FormData, name: string) {
  return String(form.get(name) ?? "");
}

function useLicenseMutation<T, R>(
  license: LicenseListItem,
  mutationFn: (input: T) => Promise<R>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: licenseListKey });
      void queryClient.invalidateQueries({ queryKey: dashboardKey });
      void queryClient.invalidateQueries({ queryKey: catalogKey });
      void queryClient.invalidateQueries({ queryKey: ["admin", "customers"] });
      if (license.customer_id) {
        void queryClient.invalidateQueries({
          queryKey: ["admin", "customer-detail", license.customer_id],
        });
      }
    },
  });
}

function LicenseContext({ license }: { license: LicenseListItem }) {
  return (
    <div className="grid gap-1 rounded-lg bg-slate-50 px-3 py-2 text-sm">
      <span className="font-mono font-medium">{license.license_key}</span>
      <span className="text-slate-600">
        {[license.account_name, license.product, license.plan]
          .filter(Boolean)
          .join(" · ")}
      </span>
    </div>
  );
}

function useLicensePlans(license: LicenseListItem, renewal: boolean) {
  const knownProductId = license.product_id || undefined;
  const products = useQuery({
    ...productsQuery,
    enabled: knownProductId === undefined,
  });
  const matchingProducts = products.data?.filter(
    (product) => product.name === license.product,
  );
  const productId =
    knownProductId ??
    (matchingProducts?.length === 1 ? matchingProducts[0].id : undefined);
  const plans = useQuery({
    ...plansQuery(productId ?? 0),
    enabled: productId !== undefined,
  });
  const productPlans =
    plans.data?.filter((plan) => plan.product_id === productId) ?? [];
  const currentPlan = productPlans.find((plan) =>
    license.plan_id
      ? plan.id === license.plan_id
      : plan.code === license.plan_code,
  );
  const currentAllowed = !renewal || currentPlan?.status !== "noactive";
  const choices = productPlans.filter(
    (plan) =>
      plan.id !== currentPlan?.id && (!renewal || plan.status === "active"),
  );
  const loading =
    (knownProductId === undefined && products.isPending) ||
    (productId !== undefined && plans.isPending);
  const error =
    (knownProductId === undefined ? products.error : null) ?? plans.error;
  const schema = z
    .string()
    .refine(
      (value) =>
        value === ""
          ? currentAllowed
          : choices.some((plan) => String(plan.id) === value),
      renewal
        ? "Pilih paket aktif dari produk yang sama."
        : "Pilih paket dari produk yang sama.",
    );
  return {
    currentPlan,
    choices,
    currentAllowed,
    schema,
    loading,
    error,
    unavailable: !loading && !error && productId === undefined,
    retry: () => {
      if (knownProductId === undefined && products.isError)
        void products.refetch();
      else if (productId !== undefined) void plans.refetch();
    },
  };
}

function PlanSelection({
  id,
  license,
  plans,
  value,
  onChange,
  pending,
}: {
  id: string;
  license: LicenseListItem;
  plans: ReturnType<typeof useLicensePlans>;
  value: string;
  onChange: (value: string) => void;
  pending: boolean;
}) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id}>Paket</label>
      <Combobox
        id={id}
        name="plan_id"
        value={value}
        onValueChange={onChange}
        disabled={
          pending || plans.loading || !!plans.error || plans.unavailable
        }
        options={[
          {
            value: "",
            label: plans.currentAllowed
              ? "Paket saat ini · " + license.plan
              : "Pilih paket aktif",
          },
          ...plans.choices.map((plan) => ({
            value: String(plan.id),
            label:
              plan.name + (plan.status === "noactive" ? " · Nonaktif" : ""),
          })),
        ]}
      />
      {plans.loading && (
        <p role="status" className="text-xs text-slate-500">
          Memuat pilihan paket…
        </p>
      )}
      {!plans.currentAllowed && (
        <p className="text-xs text-slate-600">
          Paket saat ini nonaktif. Pilih paket aktif dari produk ini.
        </p>
      )}
      {plans.unavailable && (
        <p className="text-xs text-slate-600">
          Produk lisensi belum dapat dicocokkan dengan katalog. Pilihan pindah
          paket tidak tersedia.
        </p>
      )}
      {plans.error && (
        <Button
          type="button"
          variant="outline"
          size="xs"
          className="w-fit"
          onClick={plans.retry}
        >
          Muat ulang paket
        </Button>
      )}
    </div>
  );
}

function EditLicenseDialog({ license, close }: DialogProps) {
  const { notify } = useAdminOutlet();
  const edit = useLicenseMutation(license, updateLicense);
  const id = useId();
  const [planId, setPlanId] = useState("");
  const plans = useLicensePlans(license, false);
  const schema = z.object({
    plan_id: z.preprocess((value) => value ?? "", plans.schema),
    user_limit: numberInput("Kuota akuns", 0),
    auto_renew: z.literal("1").optional(),
    notes: z.string(),
    clear_notes: z.literal("1").optional(),
  });
  const initialNotes = license.notes ?? "";

  function submit(form: FormData) {
    const userLimit = Number(field(form, "user_limit"));
    const autoRenew = form.has("auto_renew");
    const notes = field(form, "notes");
    const clearNotes = form.has("clear_notes");
    const changes = {
      ...(field(form, "plan_id") && {
        plan_id: Number(field(form, "plan_id")),
      }),
      ...(userLimit !== license.user_limit && { user_limit: userLimit }),
      ...(autoRenew !== license.auto_renew && { auto_renew: autoRenew }),
      ...((clearNotes || notes !== initialNotes) && {
        notes: clearNotes ? "" : notes,
      }),
    };
    if (Object.keys(changes).length === 0) {
      notify("Tidak ada perubahan lisensi.", "info");
      close();
      return;
    }
    edit.mutate(
      { id: license.id, ...changes },
      {
        onSuccess: () => {
          notify("Lisensi berhasil diperbarui.");
          close();
        },
      },
    );
  }

  return (
    <AdminFormDialog
      title="Edit Lisensi"
      close={close}
      submit={submit}
      schema={schema}
      pending={edit.isPending}
      error={edit.error ?? plans.error ?? undefined}
    >
      <LicenseContext license={license} />
      <PlanSelection
        id={id + "-plan"}
        license={license}
        plans={plans}
        value={planId}
        onChange={setPlanId}
        pending={edit.isPending}
      />
      <label>
        Kuota akun
        <input
          name="user_limit"
          type="number"
          min={0}
          required
          defaultValue={license.user_limit}
        />
      </label>
      <label className="flex! items-center gap-2!">
        <input
          name="auto_renew"
          type="checkbox"
          value="1"
          className="size-4 accent-blue-600"
          defaultChecked={license.auto_renew}
        />
        Perpanjangan otomatis
      </label>
      <label>
        Catatan
        <textarea
          name="notes"
          rows={3}
          defaultValue={initialNotes}
          placeholder={
            license.notes === undefined
              ? "Isi untuk mengganti catatan yang tersimpan"
              : undefined
          }
        />
      </label>
      {license.notes === undefined && (
        <label className="flex! items-center gap-2!">
          <input
            name="clear_notes"
            type="checkbox"
            value="1"
            className="size-4 accent-blue-600"
          />
          Kosongkan catatan tersimpan
        </label>
      )}
    </AdminFormDialog>
  );
}

function RenewLicenseDialog({ license, close }: DialogProps) {
  const { notify } = useAdminOutlet();
  const renew = useLicenseMutation(license, renewLicense);
  const id = useId();
  const [planId, setPlanId] = useState("");
  const [recordPayment, setRecordPayment] = useState(false);
  const plans = useLicensePlans(license, true);
  const targetPlan = planId
    ? plans.choices.find((plan) => String(plan.id) === planId)
    : plans.currentPlan;
  const schema = z
    .object({
      plan_id: z.preprocess((value) => value ?? "", plans.schema),
      duration_months: durationInput,
      record_payment: z.literal("1").optional(),
      amount: amountInput.optional(),
      method: paymentMethod.optional(),
      payment_note: paymentNote.optional(),
    })
    .refine(
      (value) => value.record_payment !== "1" || !!value.method,
      "Pilih metode pembayaran.",
    );

  function submit(form: FormData) {
    const plan = field(form, "plan_id");
    const duration = field(form, "duration_months");
    const amount = field(form, "amount");
    const method = paymentMethod.safeParse(form.get("method"));
    const note = field(form, "payment_note").trim();
    renew.mutate(
      {
        id: license.id,
        ...(plan && { plan_id: Number(plan) }),
        ...(duration && { duration_months: Number(duration) }),
        ...(form.has("record_payment") && {
          record_payment: true,
          ...(amount && { amount: Number(amount) }),
          ...(method.success && { method: method.data }),
          ...(note && { payment_note: note }),
        }),
      },
      {
        onSuccess: ({ data, msg }) => {
          const message = data?.expires_at
            ? "Lisensi diperpanjang hingga " + dateLabel(data.expires_at) + "."
            : msg || "Lisensi berhasil diperpanjang.";
          notify(
            message +
              (data?.invoice_no ? " Invoice " + data.invoice_no + "." : ""),
          );
          close();
        },
      },
    );
  }

  return (
    <AdminFormDialog
      title="Perpanjang Lisensi"
      close={close}
      action="Perpanjang"
      submit={submit}
      schema={schema}
      pending={renew.isPending}
      error={renew.error ?? plans.error ?? undefined}
    >
      <LicenseContext license={license} />
      {license.expires_at && license.status !== "pending" && (
        <p className="text-sm text-slate-600">
          Masa berlaku saat ini hingga {dateLabel(license.expires_at)}.
        </p>
      )}
      <PlanSelection
        id={id + "-plan"}
        license={license}
        plans={plans}
        value={planId}
        onChange={setPlanId}
        pending={renew.isPending}
      />
      <label>
        Durasi (bulan)
        <input
          name="duration_months"
          type="number"
          min={1}
          placeholder={
            targetPlan
              ? String(planDuration(targetPlan))
              : "Durasi bawaan paket"
          }
        />
      </label>
      <label className="flex! items-center gap-2!">
        <input
          name="record_payment"
          type="checkbox"
          value="1"
          className="size-4 accent-blue-600"
          checked={recordPayment}
          onChange={(event) => setRecordPayment(event.target.checked)}
        />
        Catat pembayaran lunas
      </label>
      {recordPayment && (
        <>
          <label>
            Nominal pembayaran (Rp)
            <input
              name="amount"
              type="number"
              min={0}
              step="any"
              placeholder={
                targetPlan ? money(targetPlan.price) : "Harga bawaan paket"
              }
            />
          </label>
          <div className="grid gap-1.5">
            <label htmlFor={id + "-method"}>Metode pembayaran</label>
            <Combobox
              id={id + "-method"}
              name="method"
              defaultValue=""
              required
              options={licensePaymentMethods.map((value) => ({
                value,
                label: methodLabels[value],
              }))}
            />
          </div>
          <label>
            Catatan pembayaran
            <textarea name="payment_note" rows={2} maxLength={255} />
          </label>
        </>
      )}
    </AdminFormDialog>
  );
}

function ChangeLicenseStatusDialog({
  license,
  close,
  canRevoke,
}: DialogProps & { canRevoke: boolean }) {
  const { notify } = useAdminOutlet();
  const change = useLicenseMutation(license, setLicenseStatus);
  const id = useId();
  const [status, setStatus] = useState("");
  const options = manualStatuses.filter(
    (option) =>
      option.value !== license.status &&
      (option.value !== "revoked" || canRevoke),
  );
  const statusSchema = z
    .enum(["active", "suspended", "revoked"], { error: "Pilih status tujuan." })
    .refine(
      (value) => options.some((option) => option.value === value),
      "Status tujuan tidak tersedia.",
    );
  const schema = z.object({ status: statusSchema, reason: statusReason });

  function submit(form: FormData) {
    const target = statusSchema.safeParse(form.get("status"));
    if (!target.success) return;
    const reason = field(form, "reason").trim();
    change.mutate(
      { id: license.id, status: target.data, ...(reason && { reason }) },
      {
        onSuccess: () => {
          notify("Status lisensi berhasil diperbarui.");
          close();
        },
      },
    );
  }

  return (
    <AdminFormDialog
      title="Ubah Status Lisensi"
      close={close}
      action="Ubah Status"
      compact
      destructive={status === "revoked" || status === "suspended"}
      submit={submit}
      schema={schema}
      pending={change.isPending}
      error={change.error ?? undefined}
    >
      <LicenseContext license={license} />
      <div className="grid gap-1.5">
        <label htmlFor={id + "-status"}>Status tujuan</label>
        <Combobox
          id={id + "-status"}
          name="status"
          value={status}
          onValueChange={setStatus}
          required
          options={options}
        />
      </div>
      {status === "revoked" && (
        <p className="text-sm font-medium text-red-700">
          Pencabutan bersifat permanen. Lisensi yang dicabut tidak dapat diaktifkan kembali.
        </p>
      )}
      {status === "active" && license.status === "pending" && (
        <p className="text-sm text-slate-600">
          Aktifkan lisensi setelah tagihan lunas.
        </p>
      )}
      <label>
        Alasan (opsional)
        <textarea name="reason" rows={3} maxLength={255} />
      </label>
    </AdminFormDialog>
  );
}

export function LicenseActionDialog({
  action,
  license,
  close,
  canRevoke,
}: DialogProps & {
  action: LicenseMutationAction;
  canRevoke: boolean;
}) {
  if (action === "edit")
    return <EditLicenseDialog license={license} close={close} />;
  if (action === "renew")
    return <RenewLicenseDialog license={license} close={close} />;
  return (
    <ChangeLicenseStatusDialog
      license={license}
      close={close}
      canRevoke={canRevoke}
    />
  );
}
