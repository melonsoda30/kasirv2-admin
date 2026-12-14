import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useAdminOutlet } from "../../../state/admin-outlet";
import { getSessionVersion } from "../../../state/auth-session";
import {
  adminAccountsQuery,
  saveAdminAccount,
  type AdminAccount,
} from "../../../state/settings-api";
import { AdminFormDialog } from "../AdminFormDialog";

const resetPasswordForm = z
  .object({
    password: z.string().min(8, "Password minimal 8 karakter."),
    confirm_password: z.string(),
  })
  .refine((values) => values.password === values.confirm_password, {
    message: "Konfirmasi password harus sama dengan password baru.",
    path: ["confirm_password"],
  });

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
        <span>
          Password baru{" "}
          <span className="text-red-600" aria-hidden="true">
            *
          </span>
        </span>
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
        <span>
          Konfirmasi password baru{" "}
          <span className="text-red-600" aria-hidden="true">
            *
          </span>
        </span>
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
