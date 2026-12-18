import { ChevronsUpDown, KeyRound, LogOut, UserRound } from 'lucide-react'
import { AccountIdentity } from './AccountIdentity'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { SidebarFooter, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from './ui/sidebar'
import { useSidebar } from './ui/sidebar-context'
import type { AdminIdentity } from '../state/auth-session'

const accountMenuItemClass = 'min-h-9 cursor-pointer rounded-lg text-sm text-slate-700 [&_svg]:text-slate-400 focus:bg-slate-100 focus:text-slate-900 focus:shadow-none data-highlighted:bg-slate-100 data-highlighted:text-slate-900 data-highlighted:shadow-none'

export function SidebarAccount({ admin, onProfile, onChangePassword, onSignOut }: {
  admin: AdminIdentity
  onProfile: () => void
  onChangePassword: () => void
  onSignOut: () => void
}) {
  const { isMobile } = useSidebar()

  return <SidebarFooter>
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton type="button" size="lg" className="h-14 gap-2 rounded-xl border border-slate-200/70 bg-slate-50/80 px-2 py-2 text-slate-900 hover:bg-slate-100 data-[state=open]:bg-slate-100 [[data-collapsible=icon]_&]:size-10 [[data-collapsible=icon]_&]:border-0 [[data-collapsible=icon]_&]:bg-transparent [[data-collapsible=icon]_&]:p-0" aria-label={'Menu akun ' + admin.fullname}>
              <AccountIdentity admin={admin} />
              <ChevronsUpDown className="ml-auto size-4 text-slate-400 [[data-collapsible=icon]_&]:hidden" aria-hidden="true" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="z-[60] w-[min(max(220px,var(--radix-dropdown-menu-trigger-width)),calc(100vw-16px))] rounded-xl border-slate-200/80 bg-white text-slate-900" side={isMobile ? 'top' : 'right'} align="end" sideOffset={isMobile ? 6 : 12}>
            <DropdownMenuLabel className="flex items-center gap-2 px-2 py-2"><AccountIdentity admin={admin} /></DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-100" />
            <DropdownMenuGroup>
              <DropdownMenuItem className={accountMenuItemClass} onSelect={onProfile}><UserRound aria-hidden="true" />Profil</DropdownMenuItem>
              <DropdownMenuItem className={accountMenuItemClass} onSelect={onChangePassword}><KeyRound aria-hidden="true" />Ganti Password</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="bg-slate-100" />
            <DropdownMenuItem className="min-h-9 cursor-pointer rounded-lg text-sm text-rose-600 [&_svg]:text-rose-500 focus:bg-rose-50 focus:text-rose-700 data-highlighted:bg-rose-50 data-highlighted:text-rose-700" onSelect={onSignOut}><LogOut aria-hidden="true" />Keluar</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarFooter>
}
