import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAdminOutlet } from "../../../state/admin-outlet";
import {
  deleteAdminAccount,
  settingsKey,
  type AdminAccount,
} from "../../../state/settings-api";
import { AdminFormDialog } from "../AdminFormDialog";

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
