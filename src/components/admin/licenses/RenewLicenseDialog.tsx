import { useId, useState } from "react";
import { z } from "zod";
import { dateLabel, money } from "../../../data";
import { useAdminOutlet } from "../../../state/admin-outlet";
import {
  licensePaymentMethods,
  renewLicense,
} from "../../../state/license-api";
import { planDuration } from "../../../state/product-api";
import { Combobox } from "../../ui/combobox";
import { AdminFormDialog } from "../AdminFormDialog";
import { numberInput } from "../admin-form-schemas";
import {
  field,
  useLicenseMutation,
  useLicensePlans,
  type LicenseDialogProps,
} from "./license-action-utils";
import { PlanSelection } from "./PlanSelection";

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

export function RenewLicenseDialog({ license, close }: LicenseDialogProps) {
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
          <div className="grid gap-2">
            <label htmlFor={id + "-method"}>
              <span>
                Metode pembayaran{" "}
                <span className="text-red-600" aria-hidden="true">
                  *
                </span>
              </span>
            </label>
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
