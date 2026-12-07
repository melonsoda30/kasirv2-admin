import { dateLabel, type License } from '../../data'

export function LicenseDate({ license }: { license: License }) {
  return <span className={license.expires && license.status !== 'pending' ? '' : "text-sm text-slate-500"}>{license.status === 'pending' ? '—' : dateLabel(license.expires)}</span>
}
