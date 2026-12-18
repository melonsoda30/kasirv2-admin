import type { ActivityItem } from '../../activity'

export function ActivityList({ items }: { items: (ActivityItem & { id?: number })[] }) {
  return <ul className="list-none p-0" role="list">
    {items.map(({ id, icon: ActivityIcon, title, detail, time }) => <li key={id ?? title}
      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-4 py-4 text-sm first:pt-0 not-first:border-t not-first:border-slate-100 last:pb-0">
      <span className="inline-grid size-8 place-items-center rounded-xl bg-blue-50 text-blue-600"><ActivityIcon size={16} strokeWidth={1.8} aria-hidden="true" /></span>
      <div className="min-w-0">
        <strong className="block font-medium text-slate-900">{title}</strong>
        <p className="text-xs wrap-anywhere text-slate-500">{detail}</p>
      </div>
      <span className="text-[11px] whitespace-nowrap text-slate-400">{time}</span>
    </li>)}
  </ul>
}
