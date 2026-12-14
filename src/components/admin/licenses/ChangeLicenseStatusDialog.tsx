import { useId, useState } from "react";
import { z } from "zod";
import { useAdminOutlet } from "../../../state/admin-outlet";
import {
  setLicenseStatus,
  type ManualLicenseStatus,
} from "../../../state/license-api";
import { Combobox } from "../../ui/combobox";
import { AdminFormDialog } from "../AdminFormDialog";
import {
  field,
  useLicenseMutation,
  type LicenseDialogProps,
} from "./license-action-utils";

const manualStatuses = [
  { value: "active", label: "Aktif" },
  { value: "suspended", label: "Ditangguhkan" },
  { value: "revoked", label: "Dicabut permanen" },
] satisfies { value: ManualLicenseStatus; label: string }[];

const statusReason = z.string().max(255, "Alasan maksimal 255 karakter.");

export function ChangeLicenseStatusDialog({
  license,
  close,
  canRevoke,
}: LicenseDialogProps & { canRevoke: boolean }) {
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
      <div className="grid gap-2">
        <label htmlFor={id + "-status"}>
          <span>
            Status tujuan{" "}
            <span className="text-red-600" aria-hidden="true">
              *
            </span>
          </span>
        </label>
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
          Pencabutan bersifat permanen. Lisensi yang dicabut tidak dapat
          diaktifkan kembali.
        </p>
      )}
      {status === "active" && license.status === "pending" && (
        <p className="text-sm text-slate-600">
          Aktifkan lisensi setelah tagihan lunas.
        </p>
      )}
      <label>
        Alasan
        <textarea name="reason" rows={3} maxLength={255} />
      </label>
    </AdminFormDialog>
  );
}
