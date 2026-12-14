import { adminRoleLabel, type AdminIdentity } from '../state/auth-session'

export function AccountIdentity({ admin }: { admin: AdminIdentity }) {
  const initials = admin.fullname.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  return <>
    <span className="inline-grid size-8 flex-none place-items-center rounded-full border-0 bg-blue-600 text-[11px] font-bold text-white" aria-hidden="true">{initials}</span>
    <span className="grid min-w-0 flex-1 text-left leading-[1.35] [[data-collapsible=icon]_&]:hidden">
      <strong className="truncate text-sm">{admin.fullname}</strong>
      <span className="truncate text-[11px] font-normal text-slate-400">{adminRoleLabel(admin.role)}</span>
    </span>
  </>
}
