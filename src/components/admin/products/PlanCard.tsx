import { Check, Pencil } from "lucide-react";
import { Button } from "../../ui/button";
import { money, rupiah } from "../../../data";
import { planDuration, type PlanListItem } from "../../../state/product-api";
import { ProductStatusBadge } from "./ProductStatusBadge";

export function PlanCard({
  plan,
  open,
}: {
  plan: PlanListItem;
  open: () => void;
}) {
  const features = (
    Array.isArray(plan.features)
      ? plan.features
      : (plan.features ?? "").split(/\r?\n/)
  )
    .map((feature) => feature.trim())
    .filter(Boolean);

  return (
    <article className="flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <ProductStatusBadge active={plan.status === "active"} />
        {plan.badge && (
          <span className="inline-flex h-6 max-w-full items-center rounded-full bg-blue-50 px-2 text-xs font-medium wrap-anywhere text-blue-700">
            {plan.badge}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-xl font-semibold tracking-tight wrap-anywhere text-slate-950 tabular-nums">
          {plan.price_text || money(plan.price)}
        </span>
        <span className="text-xs text-slate-500">
          / {planDuration(plan)} bulan
        </span>
      </div>
      {planDuration(plan) > 1 && (
        <p className="mt-0 text-xs text-slate-500 tabular-nums">
          {plan.price_per_month_text || money(plan.price_per_month)} / bulan
        </p>
      )}
      <h4 className="mt-4 text-sm font-semibold wrap-anywhere text-slate-900">
        {plan.name}
      </h4>
      <p className="mt-0 font-mono text-xs wrap-anywhere text-slate-500">
        {plan.code}
      </p>
      <ul className="my-4 space-y-2 text-sm text-slate-600">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-2 wrap-anywhere">
            <span className="mt-0 grid size-4 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-700">
              <Check className="size-2.5" aria-hidden="true" />
            </span>
            <span className="min-w-0">{feature}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-auto space-y-2 border-t border-slate-100 pt-4 text-xs tabular-nums">
        <div className="flex flex-wrap justify-between gap-x-2 gap-y-2">
          <dt className="text-slate-500">Lisensi aktif / total</dt>
          <dd className="font-medium text-slate-900">
            {rupiah.format(plan.sold_active)} / {rupiah.format(plan.sold_total)}
          </dd>
        </div>
        <div className="flex flex-wrap justify-between gap-x-2 gap-y-2">
          <dt className="text-slate-500">Kontribusi MRR</dt>
          <dd className="font-medium wrap-anywhere text-slate-900">
            {plan.mrr_text || money(plan.mrr)}
          </dd>
        </div>
      </dl>
      <Button
        size="sm"
        variant="outline"
        className="mt-4 w-full"
        onClick={open}
        aria-label={`Edit ${plan.name}`}
      >
        <Pencil aria-hidden="true" />
        Edit Paket
      </Button>
    </article>
  );
}
