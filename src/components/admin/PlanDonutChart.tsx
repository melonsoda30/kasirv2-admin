import { Pie, PieChart, ResponsiveContainer } from 'recharts'

type PlanSlice = { name: string; value: number; fill: string }

export function PlanDonutChart({ slices }: { slices: PlanSlice[] }) {
  const data = slices.some((slice) => slice.value > 0) ? slices : [{ name: '', value: 1, fill: 'var(--color-slate-200)' }]

  return <div className="aspect-square w-[clamp(112px,11vw,156px)]" aria-hidden="true">
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }} accessibilityLayer={false}>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="66%" outerRadius="100%"
          startAngle={90} endAngle={-270} stroke="none" isAnimationActive={false} />
      </PieChart>
    </ResponsiveContainer>
  </div>
}
