import { useId } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { money } from '../../data'

const axisCurrency = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function RevenueChart({ series }: { series: { key: string; label: string; year: number; value: number }[] }) {
  const gradient = useId()
  const max = Math.max(...series.map(({ value }) => value), 1)
  const min = Math.min(...series.map(({ value }) => value), 0)

  return <div className="h-[190px] w-full" aria-label="Pendapatan per bulan">
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <AreaChart data={series} margin={{ top: 5, right: 2, bottom: 0, left: 2 }} accessibilityLayer>
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="var(--color-blue-50)" />
            <stop offset="1" stopColor="var(--color-blue-50)" stopOpacity={0.82} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--color-slate-200)" />
        <XAxis dataKey="key" axisLine={false} tickLine={false} tickMargin={6} tick={{ fontSize: 11, fill: 'var(--color-slate-500)' }}
          height={21} padding={{ left: 12, right: 12 }} interval="preserveStartEnd"
          tickFormatter={(key: string) => series.find((point) => point.key === key)?.label ?? key} />
        <YAxis
          domain={[min, max]}
          width="auto"
          allowDecimals={false}
          tickLine={false}
          tickMargin={6}
          axisLine={{ stroke: 'var(--color-slate-200)' }}
          tick={{ fontSize: 11, fill: 'var(--color-slate-500)' }}
          tickFormatter={(value: number) => axisCurrency.format(value)}
        />
        <Tooltip formatter={(value) => [money(Number(value)), 'Pendapatan']}
          labelFormatter={(key) => {
            const point = series.find((point) => point.key === key)
            return point ? point.label + ' ' + point.year : key
          }} />
        <Area type="linear" dataKey="value" baseValue={0} stroke="var(--color-blue-600)" strokeWidth={2.5}
          fill={'url(#' + gradient + ')'} fillOpacity={1} dot={false} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  </div>
}
