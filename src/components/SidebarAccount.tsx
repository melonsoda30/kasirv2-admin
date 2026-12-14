import { ChevronsUpDown, KeyRound, LogOut, UserRound } from 'lucide-react'
import { AccountIdentity } from './AccountIdentity'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from './ui/dropdown-menu'
import { SidebarFooter, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from './ui/sidebar'
import { useSidebar } from './ui/sidebar-context'
import type { AdminIdentity } from '../state/auth-session'

const accountMenuItemClass = 'min-h-[34px] cursor-pointer rounded-md text-[13px] [&_svg]:text-slate-400 focus:bg-slate-800 focus:text-white focus:shadow-none data-highlighted:bg-slate-800 data-highlighted:text-white data-highlighted:shadow-none'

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
            <SidebarMenuButton type="button" size="lg" className="h-12 gap-2 border-0 px-2 py-2 bg-transparent text-slate-50 hover:bg-slate-800 data-[state=open]:bg-slate-800 [[data-collapsible=icon]_&]:size-11 [[data-collapsible=icon]_&]:p-0" aria-label={'Menu akun ' + admin.fullname}>
              <AccountIdentity admin={admin} />
              <ChevronsUpDown className="ml-auto size-[15px] [[data-collapsible=icon]_&]:hidden" aria-hidden="true" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="z-[60] w-[min(max(216px,var(--radix-dropdown-menu-trigger-width)),calc(100vw-16px))] rounded-[10px] border-slate-700 bg-slate-900 text-slate-50 shadow-xl" side={isMobile ? 'top' : 'right'} align="end" sideOffset={isMobile ? 6 : 12}>
            <DropdownMenuLabel className="flex items-center gap-2 px-2 py-2"><AccountIdentity admin={admin} /></DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-700" />
            <DropdownMenuGroup>
              <DropdownMenuItem className={accountMenuItemClass} onSelect={onProfile}><UserRound aria-hidden="true" />Profil</DropdownMenuItem>
              <DropdownMenuItem className={accountMenuItemClass} onSelect={onChangePassword}><KeyRound aria-hidden="true" />Ganti Password</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="bg-slate-700" />
            <DropdownMenuItem className={accountMenuItemClass} onSelect={onSignOut}><LogOut aria-hidden="true" />Keluar</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarFooter>
}
