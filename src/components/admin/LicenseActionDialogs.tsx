import type {
  LicenseDialogProps,
  LicenseMutationAction,
} from "./licenses/license-action-utils";
import { ChangeLicenseStatusDialog } from "./licenses/ChangeLicenseStatusDialog";
import { EditLicenseDialog } from "./licenses/EditLicenseDialog";
import { RenewLicenseDialog } from "./licenses/RenewLicenseDialog";

export type { LicenseMutationAction };

export function LicenseActionDialog({
  action,
  license,
  close,
  canRevoke,
}: LicenseDialogProps & {
  action: LicenseMutationAction;
  canRevoke: boolean;
}) {
  if (action === "edit")
    return <EditLicenseDialog license={license} close={close} />;
  if (action === "renew")
    return <RenewLicenseDialog license={license} close={close} />;
  return (
    <ChangeLicenseStatusDialog
      license={license}
      close={close}
      canRevoke={canRevoke}
    />
  );
}
