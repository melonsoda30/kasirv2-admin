import { Button } from "../components/ui/button";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Clock,
  CreditCard,
  KeyRound,
  RefreshCw,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";
import { ActivityList } from "../components/admin/ActivityList";
import { DashboardSkeleton } from "../components/admin/DashboardSkeleton";
import { ExpiringLicenses } from "../components/admin/ExpiringLicenses";
import { Badge, PageHeading } from "../components/admin";
import { Combobox } from "../components/ui/combobox";
import { Skeleton } from "../components/ui/skeleton";
import { ErrorToast } from "../components/ui/sonner";
import { PlanDistribution } from "../components/admin/PlanDistribution";
import { RevenueChart } from "../components/admin/RevenueChart";
import { compactMoney, rupiah } from "../data";

import { dashboardQuery, type DashboardActivity } from "../state/dashboard-api";

const percent = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });
const activityDate = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});
const kpiIcons: Record<string, LucideIcon> = {
  mrr: TrendingUp,
  active_licenses: KeyRound,
  new_customers: Users,
  churn: RefreshCw,
  churn_rate: RefreshCw,
};

const defaultMonths = 12;
const periodOptions = [defaultMonths, 6, 3].map((months) => ({
  value: String(months),
  label: months + " bulan terakhir",
}));

function formatActivity(item: DashboardActivity) {
  const timestamp = item.created_at;
  const date = new Date(
    timestamp.includes(" ")
      ? timestamp.replace(" ", "T") + "+07:00"
      : timestamp,
  );
  return {
    id: item.id,
    icon: item.type === "payment_received" ? CreditCard : Clock,
    title: item.title,
    detail: item.detail,
    time: Number.isNaN(date.getTime()) ? timestamp : activityDate.format(date),
  };
}

export default function DashboardPage() {
  const [months, setMonths] = useState(defaultMonths);

  const summary = useQuery(dashboardQuery(months));
  const data = summary.data;
  const summaryLoading = summary.isPending || (summary.isFetching && !data);

  return (
    <>
      <PageHeading
        title="Ringkasan"
        subtitle={
          "Performa lisensi dan pendapatan " + months + " bulan terakhir"
        }
      >
        <div className="w-44">
          <label className="sr-only" htmlFor="dashboard-period">
            Periode ringkasan
          </label>
          <Combobox
            id="dashboard-period"
            value={String(months)}
            options={periodOptions}
            onValueChange={(value) => {
              if (value) setMonths(Number(value));
            }}
          />
        </div>
      </PageHeading>

      {summaryLoading && <DashboardSkeleton />}
      {summary.isError && !summaryLoading && (
        <div className="mb-4">
          <ErrorToast error={summary.error} title="Ringkasan gagal dimuat." />
          <Button
            variant="outline"
            type="button"
            disabled={summary.isFetching}
            aria-label={
              summary.isFetching ? "Memuat ulang ringkasan" : undefined
            }
            onClick={() => void summary.refetch()}
          >
            {summary.isFetching ? (
              <Skeleton className="h-4 w-16" />
            ) : (
              "Coba lagi"
            )}
          </Button>
        </div>
      )}

      {data && (
        <>
          {data.status_summary.pending > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-4 rounded-2xl border border-amber-200/70 bg-amber-50/70 px-6 py-4">
              <span className="inline-grid size-10 flex-none place-items-center rounded-xl bg-amber-100/80 text-amber-700">
                <CreditCard size={18} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-amber-950">
                  {rupiah.format(data.status_summary.pending)} akun menunggu
                  pembayaran
                </div>
                <div className="text-xs text-amber-800/80">
                  Akun sudah punya kode lisensi dan dapat dipakai setelah
                  tagihan lunas.
                </div>
              </div>
            </div>
          )}

          <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {data.kpi.map((item) => {
              const KpiIcon = kpiIcons[item.key] ?? TrendingUp;
              const value =
                item.format === "currency"
                  ? compactMoney(item.value)
                  : item.format === "percent"
                    ? percent.format(item.value) + "%"
                    : rupiah.format(item.value);
              const delta =
                item.delta_pct === null
                  ? null
                  : (item.delta_dir === "up"
                      ? "↗ "
                      : item.delta_dir === "down"
                        ? "↘ "
                        : "") +
                    percent.format(Math.abs(item.delta_pct)) +
                    "%";
              const deltaTone =
                item.delta_dir === "up"
                  ? "positive"
                  : item.delta_dir === "down"
                    ? "negative"
                    : "neutral";
              return (
                <section
                  className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-slate-200/70 bg-white p-6"
                  key={item.key}
                >
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <span className="inline-grid size-8 flex-none place-items-center rounded-xl bg-blue-50 text-blue-600">
                      <KpiIcon size={16} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="truncate">{item.label}</span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <strong className="text-[clamp(22px,2vw,28px)] leading-tight font-semibold tracking-tight text-slate-900 tabular-nums">
                      {value}
                    </strong>
                    {delta !== null && (
                      <Badge status={deltaTone} label={delta} />
                    )}
                  </div>
                </section>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <section className="min-w-0 rounded-2xl border border-slate-200/70 bg-white p-6 lg:col-span-8">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Grafik Pendapatan
                  </h2>
                  <p className="text-xs text-slate-500">
                    Total penerimaan lisensi berlangganan
                  </p>
                </div>
              </div>
              {data.revenue_series.length ? (
                <RevenueChart series={data.revenue_series} />
              ) : (
                <p className="text-sm text-slate-500">
                  Belum ada data pendapatan.
                </p>
              )}
            </section>

            <div className="min-w-0 lg:col-span-4">
              <PlanDistribution plans={data.plan_distribution} />
            </div>

            <div className="min-w-0 lg:col-span-8">
              <ExpiringLicenses
                licenses={data.expiring}
                total={data.status_summary.expiring}
              />
            </div>

            <section className="min-w-0 rounded-2xl border border-slate-200/70 bg-white p-6 lg:col-span-4">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Aktivitas Terbaru
                </h2>
                <p className="text-xs text-slate-500">
                  Pembaruan lisensi dan pembayaran terkini
                </p>
              </div>
              {data.activity.length ? (
                <ActivityList items={data.activity.map(formatActivity)} />
              ) : (
                <p className="text-sm text-slate-500">Belum ada aktivitas.</p>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}
