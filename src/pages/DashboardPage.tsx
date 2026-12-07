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
import { ExpiringLicenses } from "../components/admin/ExpiringLicenses";
import { Badge, PageHeading } from "../components/admin";
import { Combobox } from "../components/ui/combobox";
import { Skeleton } from "../components/ui/skeleton";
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

function DashboardSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Memuat ringkasan</span>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {[0, 1, 2, 3].map((item) => (
          <div
            key={item}
            className="grid gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3.5"
          >
            <div className="flex items-center gap-2">
              <Skeleton className="size-7.5" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-7 w-20" />
          </div>
        ))}
      </div>
      <div className="mb-4 grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="grid gap-2 rounded-xl border border-slate-200 bg-white p-5">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-52 max-w-full" />
          <Skeleton className="mt-2 h-47.5 w-full" />
        </div>
        <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mx-auto size-32 rounded-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
    </div>
  );
}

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
        <div
          className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5"
          role="alert"
        >
          <div>
            <strong>Ringkasan gagal dimuat.</strong>
            <p>{summary.error.message}</p>
          </div>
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
            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <span className="inline-grid size-8 flex-none place-items-center rounded-lg bg-slate-100 text-slate-600">
                <CreditCard size={18} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <div>
                <div className="text-sm font-semibold text-slate-900">
                  {rupiah.format(data.status_summary.pending)} akun menunggu
                  pembayaran
                </div>
                <div className="text-sm text-slate-600">
                  Akun sudah punya kode lisensi dan dapat dipakai setelah
                  tagihan lunas.
                </div>
              </div>
            </div>
          )}

          <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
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
                      ? "+"
                      : item.delta_dir === "down"
                        ? "−"
                        : "") +
                    percent.format(Math.abs(item.delta_pct)) +
                    "%";
              return (
                <section
                  className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm px-4 py-3.5"
                  key={item.key}
                >
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <span className="inline-grid size-7.5 flex-none place-items-center rounded-lg bg-blue-50 text-blue-600">
                      <KpiIcon size={18} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    {item.label}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 [&_strong]:text-[clamp(22px,2vw,30px)] [&_strong]:leading-tight [&_strong]:tracking-[-0.035em] [&_strong]:tabular-nums">
                    <strong>{value}</strong>
                    {delta !== null && <Badge label={delta} />}
                  </div>
                </section>
              );
            })}
          </div>

          <div className="mb-4 grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <section className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm p-5 min-h-7.5">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">Grafik Pendapatan</h2>
                  <p className="text-sm text-slate-500">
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

            <PlanDistribution plans={data.plan_distribution} />
            <ExpiringLicenses
              licenses={data.expiring}
              total={data.status_summary.expiring}
            />
            <section className="min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm p-5">
              <h2 className="text-base font-semibold">Aktivitas Terbaru</h2>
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
