import type { Status } from '../../data'

export function Badge({ status, label }: { status?: Status; label: string }) {
  return <span data-status={status} className="inline-flex w-fit items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-slate-700">{label}</span>
}
