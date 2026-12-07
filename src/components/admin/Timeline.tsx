import { activity, type ActivityItem } from '../../activity'

export function Timeline({ items = activity }: { items?: ActivityItem[] }) {
  return <ul className="mt-3 grid list-none gap-3 p-0">
    {items.map(({ icon: ActivityIcon, title, detail, time }) => <li key={title}
      className="relative flex items-start gap-[9px] text-xs not-last:before:absolute not-last:before:top-[30px] not-last:before:-bottom-3 not-last:before:left-3.5 not-last:before:w-px not-last:before:bg-slate-200">
      <span className="inline-grid size-8 place-items-center rounded-lg bg-slate-100 text-slate-600"><ActivityIcon size={17} strokeWidth={1.8} aria-hidden="true" /></span>
      <div><strong className="text-sm">{title}</strong><div className="text-slate-600">{detail}</div><div className="text-sm text-slate-500 text-[11px]">{time}</div></div>
    </li>)}
  </ul>
}
