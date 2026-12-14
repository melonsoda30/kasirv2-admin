import { dateLabel } from "../../../data";
import { useAdminOutlet } from "../../../state/admin-outlet";
import type { ExpiringLicense } from "../../../state/dashboard-api";
import { renewLicense } from "../../../state/license-api";
import { AdminFormDialog } from "../AdminFormDialog";
import { useDashboardLicenseMutation } from "./use-dashboard-license-mutation";

export function RenewDashboardLicense({
  license,
  close,
}: {
  license: ExpiringLicense;
  close: () => void;
}) {
  const { notify } = useAdminOutlet();
  const renew = useDashboardLicenseMutation(renewLicense);

  return (
    <AdminFormDialog
      title="Perpanjang Lisensi"
      close={close}
      action="Perpanjang"
      compact
      pending={renew.isPending}
      error={renew.error ?? undefined}
      submit={() =>
        renew.mutate(
          { id: license.id },
          {
            onSuccess: ({ data }) => {
              notify(
                "Lisensi diperpanjang hingga " +
                  dateLabel(data.expires_at) +
                  ".",
              );
              close();
            },
          },
        )
      }
    >
      <p>
        <strong>{license.company_name}</strong> ·{" "}
        <span className="font-mono text-xs">{license.license_key}</span>
      </p>
      <p>
        Masa berlaku saat ini hingga {dateLabel(license.expires_at)}. Lisensi
        akan diperpanjang sesuai durasi paket {license.plan}.
      </p>
    </AdminFormDialog>
  );
}
