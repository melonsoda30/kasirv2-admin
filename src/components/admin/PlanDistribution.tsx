import { rupiah } from "../../data";
import type { PlanDistributionEntry } from "../../state/dashboard-api";
import { PlanDonutChart } from "./PlanDonutChart";

const planColors = [
  { fill: "var(--color-blue-500)", swatch: "bg-blue-500" },
  { fill: "var(--color-indigo-600)", swatch: "bg-indigo-600" },
  { fill: "var(--color-amber-500)", swatch: "bg-amber-500" },
  { fill: "var(--color-emerald-600)", swatch: "bg-emerald-600" },
  { fill: "var(--color-sky-500)", swatch: "bg-sky-500" },
];

export function PlanDistribution({
  plans,
}: {
  plans: PlanDistributionEntry[];
}) {
  const distribution = plans.map((plan, index) => ({
    key: plan.plan_id,
    name: plan.plan,
    value: plan.total,
    ...planColors[index % planColors.length],
  }));

  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm p-5 min-h-0 md:min-h-[294px]">
      <h2 className="text-base font-semibold">Distribusi Paket</h2>
      <div className="my-3 grid justify-items-center gap-2">
        <PlanDonutChart slices={distribution} />
      </div>
      {distribution.length ? (
        <ul
          className="grid list-none gap-2 border-t border-slate-200 pt-3 text-xs text-slate-600 [&_li]:grid [&_li]:grid-cols-[9px_1fr_auto] [&_li]:items-center [&_li]:gap-2 [&_strong]:text-slate-900 [&_strong]:tabular-nums"
          aria-label="Jumlah lisensi per paket"
        >
          {distribution.map(({ key, name, value, swatch }) => (
            <li key={key}>
              <span
                className={"size-2.5 rounded-full " + swatch}
                aria-hidden="true"
              />
              <span>{name}</span>
              <strong>{rupiah.format(value)}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-slate-500">Belum ada data paket.</p>
      )}
    </section>
  );
}
