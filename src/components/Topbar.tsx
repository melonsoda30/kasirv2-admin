import { useEffect, useRef } from "react";
import { Link, useLocation, useMatch } from "@tanstack/react-router";
import { activity } from "../activity";
import type { License } from "../data";
import { navigation } from "../navigation";
import { adminRouteIds, paths } from "../routes";
import { Icon, Timeline } from "./admin";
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
    <header className="topbar">
      <SidebarTrigger
        className="icon-button"
        aria-label="Tampilkan atau ringkas menu navigasi"
        aria-keyshortcuts="Control+B Meta+B"
      />
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to={paths.dashboard}>Beranda</Link>
        <Icon name="right" size={14} />
        {customerId ? (
          <>
            <Link to={paths.customers}>Pelanggan</Link>
            <Icon name="right" size={14} />
            <strong>{customer?.customer || customerId}</strong>
          </>
        ) : (
          <strong>{navItem?.label || "Halaman tidak ditemukan"}</strong>
        )}
      </nav>
      <div className="top-tools" ref={controls}>
        <div className="top-control">
          <button
            className="icon-button notification-button"
            aria-label={unread ? "Notifikasi baru" : "Notifikasi"}
            aria-expanded={popover === "notifications"}
            onClick={() =>
              onPopoverChange(
                popover === "notifications" ? null : "notifications",
              )
            }
          >
            <Icon name="bell" size={19} />
            {unread && <span />}
          </button>
          {popover === "notifications" && (
            <div className="popover top-popover">
              <h2>Notifikasi</h2>
              <Timeline items={activity.slice(0, 3)} />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
