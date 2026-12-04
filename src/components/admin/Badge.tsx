import type { Status } from '../../data'

export function Badge({ status, label }: { status: Status; label: string }) {
  return <span className={'badge badge-' + status}>{label}</span>
}
