import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { paths } from "../../routes";
import {
  clearLocalAdminSession,
  getSessionVersion,
} from "../../state/auth-session";
import { changeAdminPassword } from "../../state/settings-api";
import { AdminFormDialog } from "./AdminFormDialog";

const passwordForm = z
  .object({
    current_password: z.string().min(1, "Isi password saat ini."),
    new_password: z.string().min(8, "Password baru minimal 8 karakter."),
    confirm_password: z.string(),
  })
  .refine((values) => values.new_password === values.confirm_password, {
    message: "Konfirmasi password harus sama dengan password baru.",
    path: ["confirm_password"],
  });

export function ChangePasswordDialog({ close }: { close: () => void }) {
  const navigate = useNavigate();
  const change = useMutation({
    gcTime: 0,
    mutationFn: async (form: FormData) => {
      const version = getSessionVersion();
      try {
        await changeAdminPassword(passwordForm.parse(Object.fromEntries(form)));
        return clearLocalAdminSession(version);
      } finally {
        form.delete("current_password");
        form.delete("new_password");
        form.delete("confirm_password");
      }
    },
    onSuccess: (cleared) => {
      if (cleared)
        void navigate({
          to: paths.login,
          search: { reason: "password-changed", redirect: paths.profile },
          replace: true,
        });
      else close();
    },
  });

  return (
    <AdminFormDialog
      title="Ganti Password"
      close={close}
      action="Ganti Password"
      compact
      submit={(form) => change.mutate(form)}
      schema={passwordForm}
      pending={change.isPending}
      error={change.error ?? undefined}
    >
      <label>
        <span>
          Password saat ini{" "}
          <span className="text-red-600" aria-hidden="true">
            *
          </span>
        </span>
        <input
          name="current_password"
          type="password"
          autoComplete="current-password"
          required
          readOnly={change.isPending}
        />
      </label>
      <label>
        <span>
          Password baru{" "}
          <span className="text-red-600" aria-hidden="true">
            *
          </span>
        </span>
        <input
          name="new_password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          readOnly={change.isPending}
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
          readOnly={change.isPending}
        />
      </label>
    </AdminFormDialog>
  );
}
