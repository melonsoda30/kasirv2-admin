import { Check } from "lucide-react";
import { money } from "../../../data";
import type { PlanDraft } from "./catalog-utils";

export function PlanPreviewCard({
  draft,
  productName,
}: {
  draft: PlanDraft;
  productName: string;
}) {
  const features = draft.features
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const active = draft.status === "active";

  return (
    <div className="grid gap-4">
      <p className="text-xs text-slate-500">
        Periksa pratinjau tampilan kartu dan detail paket sebelum menyimpan.
      </p>
      <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex h-6 w-fit items-center rounded-full px-2 text-xs font-medium whitespace-nowrap ${
              active
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {active ? "Aktif" : "Nonaktif"}
          </span>
          {draft.badge.trim() && (
            <span className="inline-flex h-6 max-w-full items-center rounded-full bg-blue-50 px-2 text-xs font-medium wrap-anywhere text-blue-700">
              {draft.badge.trim()}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-xl font-semibold tracking-tight wrap-anywhere text-slate-950 tabular-nums">
            {money(draft.price)}
          </span>
          <span className="text-xs text-slate-500">
            / {draft.duration_months} bulan
          </span>
        </div>
        {draft.duration_months > 1 && (
          <p className="mt-0 text-xs text-slate-500 tabular-nums">
            {money(Math.round(draft.price / draft.duration_months))} / bulan
          </p>
        )}
        <h4 className="mt-4 text-sm font-semibold wrap-anywhere text-slate-900">
          {draft.name}
        </h4>
        <p className="mt-0 font-mono text-xs wrap-anywhere text-slate-500">
          {draft.code.trim() || "—"}
        </p>
        {features.length > 0 ? (
          <ul className="mt-4 space-y-2 text-sm text-slate-600">
            {features.map((feature, index) => (
              <li key={index} className="flex items-start gap-2 wrap-anywhere">
                <span className="mt-0 grid size-4 shrink-0 place-items-center rounded-full bg-blue-50 text-blue-700">
                  <Check className="size-2.5" aria-hidden="true" />
                </span>
                <span className="min-w-0">{feature}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-xs text-slate-400">
            Belum ada fitur ditambahkan.
          </p>
        )}
      </article>
      <dl className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Produk</dt>
          <dd className="text-right font-medium text-slate-900">
            {productName}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Siklus tagihan</dt>
          <dd className="text-right font-medium text-slate-900">
            {draft.billing_cycle === "yearly" ? "Tahunan" : "Bulanan"}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Urutan tampil</dt>
          <dd className="text-right font-medium text-slate-900 tabular-nums">
            {draft.sort_order}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-500">Status</dt>
          <dd className="text-right font-medium text-slate-900">
            {active ? "Aktif" : "Nonaktif"}
          </dd>
        </div>
      </dl>
    </div>
  );
}
