import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAdminOutlet } from "../../../state/admin-outlet";
import {
  customerDetailKey,
  customersKey,
  deleteCustomer,
  type Customer,
} from "../../../state/customer-api";
import { dashboardKey } from "../../../state/dashboard-api";
import { licenseListKey } from "../../../state/license-api";
import { AdminFormDialog } from "../AdminFormDialog";

export function DeleteCustomerDialog({
  customer,
  close,
  onDeleted,
}: {
  customer: Customer;
  close: () => void;
  onDeleted?: () => void;
}) {
  const queryClient = useQueryClient();
  const { notify } = useAdminOutlet();
  const remove = useMutation({
    mutationFn: () => deleteCustomer(customer.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: customersKey });
      void queryClient.removeQueries({
        queryKey: [...customerDetailKey, customer.id],
      });
      void queryClient.invalidateQueries({ queryKey: dashboardKey });
      void queryClient.invalidateQueries({ queryKey: licenseListKey });
      notify(`Pelanggan ${customer.company_name} berhasil dihapus.`);
      close();
      onDeleted?.();
    },
  });

  return (
    <AdminFormDialog
      title="Hapus Pelanggan"
      action="Hapus Pelanggan"
      close={close}
      destructive
      pending={remove.isPending}
      error={remove.error ?? undefined}
      submit={() => remove.mutate()}
    >
      <p className="text-sm">
        Hapus pelanggan <strong>{customer.company_name}</strong> (
        <span className="font-mono text-xs">{customer.customer_code}</span>)
        secara permanen? Seluruh lisensi, riwayat tagihan, dan aktivitas
        pelanggan ini akan ikut terhapus.
      </p>
      <p className="text-xs text-slate-500">
        Jika hanya ingin menghentikan sementara, ubah status pelanggan menjadi{" "}
        <strong>Ditangguhkan</strong>.
      </p>
    </AdminFormDialog>
  );
}
