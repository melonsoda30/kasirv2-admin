import { useId } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { paths } from "../../../routes";
import { useAdminOutlet } from "../../../state/admin-outlet";
import {
  adminRoleLabel,
  clearLocalAdminSession,
  getSessionVersion,
} from "../../../state/auth-session";
import {
  adminRoles,
  adminStatuses,
  saveAdminAccount,
  settingsKey,
  type AdminAccount,
} from "../../../state/settings-api";
import { Combobox } from "../../ui/combobox";
import { AdminFormDialog } from "../AdminFormDialog";

const roles = adminRoles.map((value) => ({
  value,
  label: adminRoleLabel(value),
}));
const statuses = [
  { value: "active", label: "Aktif" },
  { value: "noactive", label: "Nonaktif" },
];

const password = z.string().min(8, "Password minimal 8 karakter.");
const editAdminForm = z.object({
  username: z.string().trim().min(1, "Isi username."),
  fullname: z.string().trim().min(1, "Isi nama lengkap."),
  email: z
    .string()
    .trim()
    .pipe(
      z.literal("").or(z.email({ error: "Masukkan alamat email yang valid." })),
    ),
  phone: z.string().trim(),
  role: z.enum(adminRoles, { error: "Pilih peran admin." }),
  status: z.enum(adminStatuses, { error: "Pilih status admin." }),
});
const newAdminForm = editAdminForm.extend({ password });

export function AdminAccountEditor({
  account,
  self,
  close,
}: {
  account?: AdminAccount;
  self: boolean;
  close: () => void;
}) {
  const id = useId();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { notify } = useAdminOutlet();
  const schema = account ? editAdminForm : newAdminForm;
  const save = useMutation({
    gcTime: 0,
    mutationFn: async (form: FormData) => {
      const version = getSessionVersion();
      try {
        const fields = schema.parse(Object.fromEntries(form));
        const mustSignIn =
          self &&
          (fields.status === "noactive" || fields.role !== account?.role);
        await saveAdminAccount({
          ...fields,
          ...(account && { id: account.id }),
        });
        return {
          mustSignIn,
          cleared: mustSignIn && clearLocalAdminSession(version),
        };
      } finally {
        form.delete("password");
      }
    },
    onSuccess: ({ mustSignIn, cleared }) => {
      if (cleared) {
        void navigate({
          to: paths.login,
          search: { reason: "admin-updated", redirect: paths.profile },
          replace: true,
        });
        return;
      }
      close();
      if (mustSignIn) return;
      void queryClient.invalidateQueries({ queryKey: settingsKey });
      notify(
        account
          ? "Akun admin berhasil diperbarui."
          : "Akun admin berhasil ditambahkan.",
      );
    },
  });

  return (
    <AdminFormDialog
      title={account ? "Edit Admin" : "Tambah Admin"}
      close={close}
      submit={(form) => save.mutate(form)}
      schema={schema}
      pending={save.isPending}
      error={save.error ?? undefined}
    >
      <label>
        <span>
          Username{" "}
          <span className="text-red-600" aria-hidden="true">
            *
          </span>
        </span>
        <input
          name="username"
          defaultValue={account?.username}
          required
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          readOnly={save.isPending}
        />
      </label>
      <label>
        <span>
          Nama lengkap{" "}
          <span className="text-red-600" aria-hidden="true">
            *
          </span>
        </span>
        <input
          name="fullname"
          defaultValue={account?.fullname}
          required
          readOnly={save.isPending}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          Email
          <input
            name="email"
            type="email"
            defaultValue={account?.email ?? ""}
            readOnly={save.isPending}
          />
        </label>
        <label>
          Telepon
          <input
            name="phone"
            type="tel"
            defaultValue={account?.phone ?? ""}
            readOnly={save.isPending}
          />
        </label>
        <div className="grid gap-2">
          <label htmlFor={id + "-role"}>
            <span>
              Peran{" "}
              <span className="text-red-600" aria-hidden="true">
                *
              </span>
            </span>
          </label>
          <Combobox
            id={id + "-role"}
            name="role"
            defaultValue={account?.role ?? "support"}
            options={roles}
            required
            disabled={save.isPending}
          />
        </div>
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
            defaultValue={account?.status ?? "active"}
            options={statuses}
            required
            disabled={save.isPending}
          />
        </div>
      </div>
      {!account && (
        <label>
          <span>
            Password{" "}
            <span className="text-red-600" aria-hidden="true">
              *
            </span>
          </span>
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            readOnly={save.isPending}
          />
        </label>
      )}
    </AdminFormDialog>
  );
}
