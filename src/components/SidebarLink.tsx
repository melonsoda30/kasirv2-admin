import { Link, useMatchRoute } from '@tanstack/react-router'
import type { LucideIcon } from 'lucide-react'
import { SidebarMenuButton } from './ui/sidebar'
import { useSidebar } from './ui/sidebar-context'
import { paths, type MenuPath } from '../routes'

export function SidebarLink({ to, label, icon: MenuIcon }: { to: MenuPath; label: string; icon: LucideIcon }) {
  const matchRoute = useMatchRoute()
  const active = !!matchRoute({ to, fuzzy: to === paths.customers, includeSearch: false })
  const { setOpenMobile } = useSidebar()

  return <SidebarMenuButton asChild isActive={active} tooltip={label}>
    <Link to={to} aria-label={label} activeOptions={{ exact: to !== paths.customers, includeSearch: false }} onClick={() => setOpenMobile(false)}>
      <MenuIcon size={20} strokeWidth={1.8} aria-hidden="true" /><span className="group-data-[collapsible=icon]:hidden">{label}</span>
    </Link>
  </SidebarMenuButton>
}
