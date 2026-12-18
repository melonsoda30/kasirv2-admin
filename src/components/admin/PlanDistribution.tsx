import { rupiah } from "../../data";
import type { PlanDistributionEntry } from "../../state/dashboard-api";
import { PlanDonutChart } from "./PlanDonutChart";

const planColors = [
  { fill: "var(--color-blue-600)", swatch: "bg-blue-600" },
  { fill: "var(--color-blue-400)", swatch: "bg-blue-400" },
  { fill: "var(--color-sky-400)", swatch: "bg-sky-400" },
  { fill: "var(--color-blue-200)", swatch: "bg-blue-200" },
  { fill: "var(--color-slate-300)", swatch: "bg-slate-300" },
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
  const total = distribution.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="flex h-full min-w-0 flex-col rounded-2xl border border-slate-200/70 bg-white p-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Distribusi Paket
        </h2>
        <p className="text-xs text-slate-500">
          {rupiah.format(total)} total lisensi aktif
        </p>
      </div>
      <div className="my-4 grid justify-items-center gap-2">
        <PlanDonutChart slices={distribution} />
      </div>
      {distribution.length ? (
        <ul
          className="mt-auto grid list-none gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600 [&_li]:grid [&_li]:grid-cols-[10px_1fr_auto] [&_li]:items-center [&_li]:gap-2 [&_strong]:font-semibold [&_strong]:text-slate-900 [&_strong]:tabular-nums"
          aria-label="Jumlah lisensi per paket"
        >
          {distribution.map(({ key, name, value, swatch }) => (
            <li key={key}>
              <span
                className={"size-2.5 rounded-full " + swatch}
                aria-hidden="true"
              />
              <span className="truncate">{name}</span>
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
