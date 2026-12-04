import { useId } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { money } from '../../data'

export function RevenueChart({ series }: { series: { key: string; label: string; year: number; value: number }[] }) {
  const gradient = useId()
  const max = Math.max(...series.map(({ value }) => value), 1)
  const min = Math.min(...series.map(({ value }) => value), 0)

  return <div className="revenue-chart" aria-label="Pendapatan per bulan">
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <AreaChart data={series} margin={{ top: 5, right: 2, bottom: 0, left: 2 }} accessibilityLayer>
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#dbeafe" />
            <stop offset="1" stopColor="#dbeafe" stopOpacity={0.82} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        <XAxis dataKey="key" axisLine={false} tickLine={false} tickMargin={6} tick={{ fontSize: 11, fill: 'var(--meta)' }}
          height={21} padding={{ left: 12, right: 12 }} interval="preserveStartEnd"
          tickFormatter={(key: string) => series.find((point) => point.key === key)?.label ?? key} />
        <YAxis hide domain={[min, max]} />
        <Tooltip formatter={(value) => [money(Number(value)), 'Pendapatan']}
          labelFormatter={(key) => {
            const point = series.find((point) => point.key === key)
            return point ? point.label + ' ' + point.year : key
          }} />
        <Area type="linear" dataKey="value" baseValue={0} stroke="var(--primary)" strokeWidth={2.5}
          fill={'url(#' + gradient + ')'} fillOpacity={1} dot={false} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  </div>
}
