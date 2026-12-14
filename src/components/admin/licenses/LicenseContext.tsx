import type { LicenseListItem } from "../../../state/license-api";

export function LicenseContext({ license }: { license: LicenseListItem }) {
  return (
    <div className="grid gap-2 rounded-lg bg-slate-50 px-4 py-2 text-sm">
      <span className="font-mono font-medium">{license.license_key}</span>
      <span className="text-slate-600">
        {[license.account_name, license.product, license.plan]
          .filter(Boolean)
          .join(" · ")}
      </span>
    </div>
  );
}
