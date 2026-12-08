import { useId } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { paths } from "../../routes";
import { useAdminOutlet } from "../../state/admin-outlet";
import {
  adminRoleLabel,
  clearLocalAdminSession,
  getSessionVersion,
} from "../../state/auth-session";
import {
  adminAccountsQuery,
  adminRoles,
  adminStatuses,
  deleteAdminAccount,
  saveAdminAccount,
  settingsKey,
  type AdminAccount,
} from "../../state/settings-api";
import { Combobox } from "../ui/combobox";
import { AdminFormDialog } from "./AdminFormDialog";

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
const resetPasswordForm = z
  .object({
    password,
    confirm_password: z.string(),
  })
  .refine((values) => values.password === values.confirm_password, {
    message: "Konfirmasi password harus sama dengan password baru.",
    path: ["confirm_password"],
  });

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
        Username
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
        Nama lengkap
        <input
          name="fullname"
          defaultValue={account?.fullname}
          required
          readOnly={save.isPending}
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          Email (opsional)
          <input
            name="email"
            type="email"
            defaultValue={account?.email ?? ""}
            readOnly={save.isPending}
          />
        </label>
        <label>
          Telepon (opsional)
          <input
            name="phone"
            type="tel"
            defaultValue={account?.phone ?? ""}
            readOnly={save.isPending}
          />
        </label>
        <div className="grid gap-1.5">
          <label htmlFor={id + "-role"}>Peran</label>
          <Combobox
            id={id + "-role"}
            name="role"
            defaultValue={account?.role ?? "support"}
            options={roles}
            required
            disabled={save.isPending}
          />
        </div>
        <div className="grid gap-1.5">
          <label htmlFor={id + "-status"}>Status</label>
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
          Password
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

export function ResetAdminPasswordDialog({
  account,
  close,
}: {
  account: AdminAccount;
  close: () => void;
}) {
  const queryClient = useQueryClient();
  const { notify } = useAdminOutlet();
  const reset = useMutation({
    gcTime: 0,
    mutationFn: async (form: FormData) => {
      const version = getSessionVersion();
      try {
        const { password } = resetPasswordForm.parse(Object.fromEntries(form));
        const accounts = await queryClient.fetchQuery({
          ...adminAccountsQuery,
          staleTime: 0,
        });
        if (version !== getSessionVersion())
          throw new Error("Sesi admin telah berubah.");

        const current = accounts.find(({ id }) => id === account.id);
        if (!current) throw new Error("Akun admin sudah tidak tersedia.");

        await saveAdminAccount({
          id: current.id,
          username: current.username,
          fullname: current.fullname,
          email: current.email ?? "",
          phone: current.phone ?? "",
          role: current.role,
          status: current.status,
          password,
        });
      } finally {
        form.delete("password");
        form.delete("confirm_password");
      }
    },
    onSuccess: () => {
      notify("Password admin berhasil diganti.");
      close();
    },
  });

  return (
    <AdminFormDialog
      title="Ganti Password Admin"
      action="Ganti Password"
      close={close}
      compact
      submit={(form) => reset.mutate(form)}
      schema={resetPasswordForm}
      pending={reset.isPending}
      error={reset.error ?? undefined}
    >
      <label>
        Password baru
        <input
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          readOnly={reset.isPending}
        />
      </label>
      <label>
        Konfirmasi password baru
        <input
          name="confirm_password"
          type="password"
          autoComplete="new-password"
          required
          readOnly={reset.isPending}
        />
      </label>
    </AdminFormDialog>
  );
}

export function DeleteAdminDialog({
  account,
  close,
}: {
  account: AdminAccount;
  close: () => void;
}) {
  const queryClient = useQueryClient();
  const { notify } = useAdminOutlet();
  const remove = useMutation({
    mutationFn: () => deleteAdminAccount(account.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: settingsKey });
      notify("Akun admin berhasil dihapus.");
      close();
    },
  });

  return (
    <AdminFormDialog
      title="Hapus Admin"
      action="Hapus Admin"
      close={close}
      destructive
      submit={() => remove.mutate()}
      pending={remove.isPending}
      error={remove.error ?? undefined}
    >
      <p className="text-sm">
        Hapus akun <strong>{account.fullname}</strong> ({account.username})
        secara permanen? Token dan riwayat akses akun ini akan ikut dihapus.
      </p>
    </AdminFormDialog>
  );
}
