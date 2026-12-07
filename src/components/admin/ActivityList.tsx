import type { ActivityItem } from '../../activity'

export function ActivityList({ items }: { items: (ActivityItem & { id?: number })[] }) {
  return <ul className="mt-1.5 list-none p-0" role="list">
    {items.map(({ id, icon: ActivityIcon, title, detail, time }) => <li key={id ?? title}
      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-2 py-2.5 text-sm not-first:border-t not-first:border-slate-200 last:pb-0">
      <span className="inline-grid size-8 place-items-center rounded-lg bg-slate-100 text-slate-600"><ActivityIcon size={17} strokeWidth={1.8} aria-hidden="true" /></span>
      <div>
        <strong>{title}</strong>
        <p className="text-slate-600 text-xs wrap-anywhere">{detail}</p>
      </div>
      <span className="text-sm text-slate-500 text-[11px] whitespace-nowrap">{time}</span>
    </li>)}
  </ul>
}
