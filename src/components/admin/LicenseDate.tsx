import { dateLabel, type License } from '../../data'

export function LicenseDate({ license }: { license: License }) {
  return <span className={license.expires && license.status !== 'pending' ? '' : 'muted'}>{license.status === 'pending' ? '—' : dateLabel(license.expires)}</span>
}
