import { useId, useState } from "react";
import { z } from "zod";
import { useAdminOutlet } from "../../../state/admin-outlet";
import { updateLicense } from "../../../state/license-api";
import { AdminFormDialog } from "../AdminFormDialog";
import {
  field,
  useLicenseMutation,
  useLicensePlans,
  type LicenseDialogProps,
} from "./license-action-utils";
import { PlanSelection } from "./PlanSelection";

export function EditLicenseDialog({ license, close }: LicenseDialogProps) {
  const { notify } = useAdminOutlet();
  const edit = useLicenseMutation(license, updateLicense);
  const id = useId();
  const [planId, setPlanId] = useState("");
  const plans = useLicensePlans(license, false);
  const schema = z.object({
    plan_id: z.preprocess((value) => value ?? "", plans.schema),
    auto_renew: z.literal("1").optional(),
    notes: z.string().max(5000, "Catatan maksimal 5000 karakter."),
  });
  const initialNotes = license.notes ?? "";

  function submit(form: FormData) {
    const autoRenew = form.has("auto_renew");
    const notes = field(form, "notes");
    const changes = {
      ...(field(form, "plan_id") && {
        plan_id: Number(field(form, "plan_id")),
      }),
      ...(autoRenew !== license.auto_renew && { auto_renew: autoRenew }),
      ...(notes !== initialNotes && { notes }),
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
      <PlanSelection
        id={id + "-plan"}
        license={license}
        plans={plans}
        value={planId}
        onChange={setPlanId}
        pending={edit.isPending}
      />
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
          maxLength={5000}
          defaultValue={initialNotes}
        />
      </label>
    </AdminFormDialog>
  );
}
