import { useId, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAdminOutlet } from "../../../state/admin-outlet";
import {
  customerDetailKey,
  customersKey,
  saveCustomer,
  type Customer,
  type CustomerStatus,
} from "../../../state/customer-api";
import { dashboardKey } from "../../../state/dashboard-api";
import { licenseListKey } from "../../../state/license-api";
import { Combobox } from "../../ui/combobox";
import { AdminFormDialog } from "../AdminFormDialog";

const customerStatuses: { value: CustomerStatus; label: string }[] = [
  { value: "active", label: "Aktif" },
  { value: "suspended", label: "Ditangguhkan" },
  { value: "deleted", label: "Dihapus" },
];

const customerFormSchema = z.object({
  company_name: z
    .string({ error: "Isi nama perusahaan." })
    .trim()
    .min(1, "Isi nama perusahaan.")
    .max(200, "Nama perusahaan maksimal 200 karakter."),
  pic_name: z.string().trim().max(200, "Nama PIC maksimal 200 karakter."),
  email: z
    .string()
    .trim()
    .pipe(
      z.literal("").or(z.email({ error: "Masukkan alamat email yang valid." })),
    ),
  phone: z.string().trim().max(50, "Nomor telepon maksimal 50 karakter."),
  npwp: z.string().trim().max(50, "NPWP maksimal 50 karakter."),
  address: z.string().trim().max(2000, "Alamat maksimal 2000 karakter."),
  city: z.string().trim().max(100, "Kota maksimal 100 karakter."),
  province: z.string().trim().max(100, "Provinsi maksimal 100 karakter."),
  joined_at: z
    .string()
    .trim()
    .regex(/^(\d{4}-\d{2}-\d{2})?$/, "Format tanggal bergabung tidak valid.")
    .optional(),
  status: z.enum(["active", "suspended", "deleted"], {
    error: "Pilih status pelanggan.",
  }),
  notes: z.string().max(5000, "Catatan maksimal 5000 karakter."),
});

export function CustomerEditorDialog({
  customer,
  close,
}: {
  customer?: Customer;
  close: () => void;
}) {
  const id = useId();
  const queryClient = useQueryClient();
  const { notify } = useAdminOutlet();
  const [status, setStatus] = useState<CustomerStatus>(
    customer?.status ?? "active",
  );

  const save = useMutation({
    mutationFn: async (form: FormData) => {
      const fields = customerFormSchema.parse(Object.fromEntries(form));
      return saveCustomer({
        ...(customer && { id: customer.id }),
        company_name: fields.company_name,
        pic_name: fields.pic_name,
        email: fields.email,
        phone: fields.phone,
        npwp: fields.npwp,
        address: fields.address,
        city: fields.city,
        province: fields.province,
        ...(!customer && fields.joined_at && { joined_at: fields.joined_at }),
        status: fields.status,
        notes: fields.notes,
      });
    },
    onSuccess: ({ data }) => {
      void queryClient.invalidateQueries({ queryKey: customersKey });
      if (customer) {
        void queryClient.invalidateQueries({
          queryKey: [...customerDetailKey, customer.id],
        });
      }
      void queryClient.invalidateQueries({ queryKey: dashboardKey });
      void queryClient.invalidateQueries({ queryKey: licenseListKey });
      notify(
        customer
          ? "Data pelanggan berhasil diperbarui."
          : data?.customer_code
            ? `Pelanggan ${data.customer_code} berhasil ditambahkan.`
            : "Pelanggan berhasil ditambahkan.",
      );
      close();
    },
  });

  return (
    <AdminFormDialog
      title={customer ? "Edit Pelanggan" : "Tambah Pelanggan"}
      close={close}
      submit={(form) => save.mutate(form)}
      schema={customerFormSchema}
      pending={save.isPending}
      error={save.error ?? undefined}
    >
      <label>
        <span>
          Nama perusahaan / toko{" "}
          <span className="text-red-600" aria-hidden="true">
            *
          </span>
        </span>
        <input
          name="company_name"
          required
          maxLength={200}
          defaultValue={customer?.company_name ?? ""}
          readOnly={save.isPending}
        />
      </label>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label>
          Nama PIC
          <input
            name="pic_name"
            maxLength={200}
            defaultValue={customer?.pic_name ?? ""}
            readOnly={save.isPending}
          />
        </label>
        <label>
          Email
          <input
            name="email"
            type="email"
            defaultValue={customer?.email ?? ""}
            readOnly={save.isPending}
          />
        </label>
        <label>
          Telepon
          <input
            name="phone"
            type="tel"
            maxLength={50}
            defaultValue={customer?.phone ?? ""}
            readOnly={save.isPending}
          />
        </label>
        <label>
          NPWP
          <input
            name="npwp"
            maxLength={50}
            defaultValue={customer?.npwp ?? ""}
            readOnly={save.isPending}
          />
        </label>
        <label>
          Kota
          <input
            name="city"
            maxLength={100}
            defaultValue={customer?.city ?? ""}
            readOnly={save.isPending}
          />
        </label>
        <label>
          Provinsi
          <input
            name="province"
            maxLength={100}
            defaultValue={customer?.province ?? ""}
            readOnly={save.isPending}
          />
        </label>
      </div>
      <label>
        Alamat
        <textarea
          name="address"
          rows={2}
          maxLength={2000}
          defaultValue={customer?.address ?? ""}
          readOnly={save.isPending}
        />
      </label>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <label htmlFor={id + "-status"}>
            <span>
              Status{" "}
              <span className="text-red-600" aria-hidden="true">
                *
              </span>
            </span>
          </label>
          <Combobox
            id={id + "-status"}
            name="status"
            value={status}
            onValueChange={(value) => {
              if (
                value === "active" ||
                value === "suspended" ||
                value === "deleted"
              ) {
                setStatus(value);
              }
            }}
            options={customerStatuses}
            required
            disabled={save.isPending}
          />
        </div>
        {!customer && (
          <label>
            Tanggal bergabung
            <input
              name="joined_at"
              type="date"
              readOnly={save.isPending}
            />
          </label>
        )}
      </div>
      {status === "suspended" && (
        <p className="rounded-lg bg-amber-50 px-4 py-2 text-xs text-amber-800">
          Mengubah status ke Ditangguhkan hanya menandai pelanggan dan tidak
          otomatis menonaktifkan lisensinya.
        </p>
      )}
      <label>
        Catatan
        <textarea
          name="notes"
          rows={3}
          maxLength={5000}
          defaultValue={customer?.notes ?? ""}
          readOnly={save.isPending}
        />
      </label>
    </AdminFormDialog>
  );
}
