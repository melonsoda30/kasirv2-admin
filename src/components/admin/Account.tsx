import type { License } from '../../data'

export function Account({ license, email = false }: {
  license: Pick<License, 'account' | 'customer' | 'email'> & { role: string }
  email?: boolean
}) {
  return <><div className="font-semibold group-hover/account:text-blue-700 group-hover/account:underline">{license.account} <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">{license.role}</span></div><div className="text-sm text-slate-500">{email ? license.email : license.customer}</div></>
}
