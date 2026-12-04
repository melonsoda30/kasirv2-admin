import type { License } from '../../data'

export function Account({ license, email = false }: { license: License; email?: boolean }) {
  return <><div className="account-name">{license.account} <span className={'role ' + (license.role === 'Pemilik' ? 'owner' : '')}>{license.role}</span></div><div className="muted">{email ? license.email : license.customer}</div></>
}
