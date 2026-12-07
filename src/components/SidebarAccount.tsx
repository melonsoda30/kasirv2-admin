import { Bell, ChevronsUpDown, CreditCard, LogOut, UserRound } from 'lucide-react'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { SidebarFooter, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from './ui/sidebar'
import { useSidebar } from './ui/sidebar-context'
import { adminRoleLabel, type AdminIdentity } from '../state/auth-session'

const accountMenuItemClass = 'min-h-[34px] cursor-pointer rounded-md text-[13px] [&_svg]:text-slate-400 focus:bg-slate-800 focus:text-white focus:shadow-none data-highlighted:bg-slate-800 data-highlighted:text-white data-highlighted:shadow-none'

function AccountIdentity({ admin }: { admin: AdminIdentity }) {
  const initials = admin.fullname.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  return <>
    <span className="inline-grid size-8 flex-none place-items-center rounded-full border-0 bg-blue-600 text-[11px] font-bold text-white" aria-hidden="true">{initials}</span>
    <span className="grid min-w-0 flex-1 text-left leading-[1.35] [[data-collapsible=icon]_&]:hidden">
      <strong className="truncate text-sm">{admin.fullname}</strong>
      <span className="truncate text-[11px] font-normal text-slate-400">{adminRoleLabel(admin.role)}</span>
    </span>
  </>
}

export function SidebarAccount({ admin, onProfile, onBilling, onNotifications, onSignOut }: {
  admin: AdminIdentity
  onProfile: () => void
  onBilling: () => void
  onNotifications: () => void
  onSignOut: () => void
}) {
  const { isMobile } = useSidebar()

  return <SidebarFooter>
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton type="button" size="lg" className="h-12 gap-[9px] border-0 px-2 py-1.5 bg-transparent text-slate-50 hover:bg-slate-800 data-[state=open]:bg-slate-800 [[data-collapsible=icon]_&]:size-11 [[data-collapsible=icon]_&]:p-0" aria-label={'Menu akun ' + admin.fullname}>
              <AccountIdentity admin={admin} />
              <ChevronsUpDown className="ml-auto size-[15px] [[data-collapsible=icon]_&]:hidden" aria-hidden="true" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="z-[60] w-[min(max(216px,var(--radix-dropdown-menu-trigger-width)),calc(100vw-16px))] rounded-[10px] border-slate-700 bg-slate-900 text-slate-50 shadow-xl" side={isMobile ? 'top' : 'right'} align="end" sideOffset={isMobile ? 6 : 12}>
            <DropdownMenuLabel className="flex items-center gap-[9px] px-2 py-[7px]"><AccountIdentity admin={admin} /></DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-700" />
            <DropdownMenuGroup>
              <DropdownMenuItem className={accountMenuItemClass} onSelect={onProfile}><UserRound aria-hidden="true" />Profil</DropdownMenuItem>
              <DropdownMenuItem className={accountMenuItemClass} onSelect={onBilling}><CreditCard aria-hidden="true" />Tagihan tertunda</DropdownMenuItem>
              <DropdownMenuItem className={accountMenuItemClass} onSelect={onNotifications}><Bell aria-hidden="true" />Notifikasi</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="bg-slate-700" />
            <DropdownMenuItem className={accountMenuItemClass} onSelect={onSignOut}><LogOut aria-hidden="true" />Keluar</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarFooter>
}
