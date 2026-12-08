import { Button } from "./ui/button";
import { Bell, ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useLocation, useMatch } from "@tanstack/react-router";

import type { License } from "../data";
import { navigation } from "../navigation";
import { adminRouteIds, paths } from "../routes";
import { Timeline } from "./admin";
import { SidebarTrigger } from "./ui/sidebar";

export type TopbarPopover = "notifications" | null;

export function Topbar({
  licenses,
  unread,
  popover,
  onPopoverChange,
}: {
  licenses: License[];
  unread: boolean;
  popover: TopbarPopover;
  onPopoverChange: (name: TopbarPopover) => void;
}) {
  const location = useLocation();
  const controls = useRef<HTMLDivElement>(null);
  const customerId = useMatch({
    from: adminRouteIds.customerDetail,
    shouldThrow: false,
    select: (match) => match.params.id,
  });
  const customer = licenses.find((row) => row.customerId === customerId);
  const navItem = navigation
    .flatMap((group) => group.items)
    .find((item) => item.path === location.pathname);

  useEffect(() => {
    if (!popover) return;
    function onPointerDown(event: PointerEvent) {
      if (!controls.current?.contains(event.target as Node))
        onPopoverChange(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onPopoverChange(null);
    }
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [popover, onPopoverChange]);

  return (
    <header className="sticky top-0 z-[4] flex min-h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 md:px-6">
      <SidebarTrigger
        className="shrink-0"
        aria-label="Tampilkan atau ringkas menu navigasi"
        aria-keyshortcuts="Control+B Meta+B"
      />
      <nav
        className="flex min-w-0 flex-wrap items-center gap-2 text-sm max-md:hidden [&_a]:text-slate-500 [&_a:hover]:text-blue-600 [&_svg]:text-slate-500"
        aria-label="Breadcrumb"
      >
        <Link to={paths.dashboard}>Beranda</Link>
        <ChevronRight size={14} strokeWidth={1.8} aria-hidden="true" />
        {customerId ? (
          <>
            <Link to={paths.customers}>Pelanggan</Link>
            <ChevronRight size={14} strokeWidth={1.8} aria-hidden="true" />
            <strong>{customer?.customer || customerId}</strong>
          </>
        ) : (
          <strong>
            {location.pathname === paths.profile
              ? "Profil"
              : navItem?.label || "Halaman tidak ditemukan"}
          </strong>
        )}
      </nav>
      <div
        className="ml-auto flex items-center gap-3 max-md:min-w-0 max-md:gap-[7px]"
        ref={controls}
      >
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="relative [&>span]:absolute [&>span]:top-2 [&>span]:right-2 [&>span]:size-[7px] [&>span]:rounded-full [&>span]:border [&>span]:border-white [&>span]:bg-blue-500"
            aria-label={unread ? "Notifikasi baru" : "Notifikasi"}
            aria-expanded={popover === "notifications"}
            onClick={() =>
              onPopoverChange(
                popover === "notifications" ? null : "notifications",
              )
            }
          >
            <Bell size={19} strokeWidth={1.8} aria-hidden="true" />
            {unread && <span />}
          </Button>
          {popover === "notifications" && (
            <div className="absolute top-full right-0 z-10 mt-2 min-w-full rounded-xl border border-slate-200 bg-white p-3 text-slate-900 shadow-lg w-72 max-md:max-w-[80vw]">
              <h2 className="font-semibold">Notifikasi</h2>
              <Timeline items={[]} />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
