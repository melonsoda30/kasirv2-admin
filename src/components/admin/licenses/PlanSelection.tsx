import type { LicenseListItem } from "../../../state/license-api";
import { Button } from "../../ui/button";
import { Combobox } from "../../ui/combobox";
import type { useLicensePlans } from "./license-action-utils";

export function PlanSelection({
  id,
  license,
  plans,
  value,
  onChange,
  pending,
}: {
  id: string;
  license: LicenseListItem;
  plans: ReturnType<typeof useLicensePlans>;
  value: string;
  onChange: (value: string) => void;
  pending: boolean;
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id}>Paket</label>
      <Combobox
        id={id}
        name="plan_id"
        value={value}
        onValueChange={onChange}
        disabled={
          pending || plans.loading || !!plans.error || plans.unavailable
        }
        options={[
          {
            value: "",
            label: plans.currentAllowed ? license.plan : "Pilih paket aktif",
            ...(plans.currentAllowed && { badge: "Paket saat ini" }),
          },
          ...plans.choices.map((plan) => ({
            value: String(plan.id),
            label:
              plan.name + (plan.status === "noactive" ? " · Nonaktif" : ""),
          })),
        ]}
      />
      {plans.loading && (
        <p role="status" className="text-xs text-slate-500">
          Memuat pilihan paket…
        </p>
      )}
      {!plans.currentAllowed && (
        <p className="text-xs text-slate-600">
          Paket saat ini nonaktif. Pilih paket aktif dari produk ini.
        </p>
      )}
      {plans.unavailable && (
        <p className="text-xs text-slate-600">
          Produk lisensi belum dapat dicocokkan dengan katalog. Pilihan pindah
          paket tidak tersedia.
        </p>
      )}
      {plans.error && (
        <Button
          type="button"
          variant="outline"
          size="xs"
          className="w-fit"
          onClick={plans.retry}
        >
          Muat ulang paket
        </Button>
      )}
    </div>
  );
}
