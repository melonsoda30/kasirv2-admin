import { Line, LineChart, ResponsiveContainer, YAxis } from 'recharts'

export function Sparkline({ values }: { values: number[] }) {
  const data = values.map((value) => ({ value }))

  return <div className="mt-[3px] h-9 w-full" aria-hidden="true">
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <LineChart data={data} margin={{ top: 3, right: 1, bottom: 2, left: 1 }} accessibilityLayer={false}>
        <YAxis hide domain={[0, Math.max(...values, 1)]} allowDataOverflow />
        <Line type="linear" dataKey="value" stroke="var(--color-blue-600)" strokeWidth={1.8} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  </div>
}
