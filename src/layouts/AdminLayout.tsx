import { toast } from "sonner";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { getRouteApi, Outlet, useLocation, useRouter } from "@tanstack/react-router";
import { AppSidebar } from "../components/AppSidebar";
import { Topbar, type TopbarPopover } from "../components/Topbar";
import { ChangePasswordDialog } from "../components/admin/ChangePasswordDialog";
import { Drawer } from "../components/admin/Drawer";
import { AdminFormDialog } from "../components/admin/AdminFormDialog";
import type { Panel } from "../components/admin/AdminDrawer";
import { useSidebar } from "../components/ui/sidebar-context";
import { SidebarProvider } from "../components/ui/sidebar";
import { Skeleton } from "../components/ui/skeleton";
import { adminRouteIds, paths } from "../routes";
import { AdminOutletContext, type AdminOutlet } from "../state/admin-outlet";
import { endSession } from "../state/auth-session";
import { readDemoData, saveDemoData } from "../state/demo-data";
import { adminProfileQuery } from "../state/settings-api";

const adminRoute = getRouteApi(adminRouteIds.layout);

const AdminDrawer = lazy(() =>
  import("../components/admin/AdminDrawer").then((module) => ({
    default: module.AdminDrawer,
  })),
);

type WorkspacePanel = Panel | { type: "password" };

declare module "@tanstack/react-router" {
  interface HistoryState {
    fromCustomerList?: boolean;
    panel?: WorkspacePanel;
  }
}

function AdminWorkspace() {
  const [data, setData] = useState(readDemoData);
  const [unread, setUnread] = useState(true);
  const [popoverEntry, setPopoverEntry] = useState<{
    key: string;
    name: TopbarPopover;
  } | null>(null);
  const main = useRef<HTMLElement>(null);
  const location = useLocation();
  const router = useRouter();
  const { admin } = adminRoute.useRouteContext();
  const { data: profile } = useQuery(adminProfileQuery);
  const sidebarAdmin = profile ? { ...profile, email: profile.email ?? "" } : admin;
  const { mutate: logout } = useMutation({
    mutationFn: endSession,
    networkMode: "always",
  });
  const { setOpenMobile } = useSidebar();
  const entryKey = location.state.__TSR_key ?? location.href;
  const panel = location.state.panel;
  const popover = popoverEntry?.key === entryKey ? popoverEntry.name : null;

  const setPopover = useCallback(
    (name: TopbarPopover) => {
      setPopoverEntry(name ? { key: entryKey, name } : null);
      if (name === "notifications") setUnread(false);
    },
    [entryKey],
  );

  useEffect(() => {
    saveDemoData(data);
  }, [data]);

  useEffect(() => {
    setOpenMobile(false);
  }, [entryKey, setOpenMobile]);

  useEffect(() => {
    const anchor = location.hash;
    if (anchor) {
      document.getElementById(anchor)?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    }
  }, [location.pathname, location.hash]);

  function openPanel(next: WorkspacePanel) {
    setPopover(null);
    router.history.push(location.href, { ...location.state, panel: next });
  }

  function closePanel() {
    if (router.history.canGoBack()) router.history.back();
    else
      router.history.replace(location.href, {
        ...location.state,
        panel: undefined,
      });
  }

  function notify(message: string, kind: "success" | "info" = "success") {
    toast[kind](message);
  }

  async function copy(key: string, source?: HTMLElement) {
    const toasterId = source?.closest<HTMLElement>("[data-toast-scope]")?.dataset.toastScope;
    try {
      await navigator.clipboard.writeText(key);
      toast.success("Kode lisensi disalin.", { toasterId });
    } catch {
      toast.error("Penyalinan gagal. Pilih dan salin kode lisensi secara manual.", { toasterId });
    }
  }

  function signOut() {
    setOpenMobile(false);
    setPopover(null);
    logout();
    void router.navigate({ to: paths.login, replace: true });
  }

  const outlet: AdminOutlet = { data, openPanel, copy, notify };
  const PanelFallback = panel?.type === "license" || panel?.type === "payment" ? Drawer : AdminFormDialog;

  return (
    <>
      <a className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2" href="#main-content">
        Ke konten utama
      </a>
      <AppSidebar
        admin={sidebarAdmin}
        isOwner={profile?.is_owner ?? admin.role === "owner"}
        onProfile={() => {
          setOpenMobile(false);
          setPopover(null);
          void router.navigate({ to: paths.profile });
        }}
        onChangePassword={() => {
          setOpenMobile(false);
          openPanel({ type: "password" });
        }}
        onSignOut={signOut}
      />
      <div className="min-w-0 flex-1">
        <Topbar
          licenses={data.licenses}
          unread={unread}
          popover={popover}
          onPopoverChange={setPopover}
        />
        <main className="mx-auto w-full p-6 focus:outline-none focus:shadow-none max-md:px-3.5 max-md:pt-4" ref={main} id="main-content" tabIndex={-1}>
          <AdminOutletContext.Provider value={outlet}>
            <Outlet />
          </AdminOutletContext.Provider>
        </main>
      </div>
      {panel?.type === "password" && (
        <ChangePasswordDialog close={closePanel} />
      )}
      {panel && panel.type !== "password" && (
        <Suspense fallback={
          <PanelFallback title={<><span className="sr-only">Memuat panel</span><Skeleton className="h-6 w-36" /></>} close={closePanel}>
            <div className="grid gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 w-full" />
            </div>
          </PanelFallback>
        }>
          <AdminDrawer
            key={entryKey}
            panel={panel}
            data={data}
            setData={setData}
            close={closePanel}
            notify={notify}
            copy={copy}
            openCustomer={(id) =>
              void router.navigate({ to: paths.customerDetail, params: { id } })
            }
            show={openPanel}
          />
        </Suspense>
      )}
    </>
  );
}

export default function AdminLayout() {
  return (
    <SidebarProvider>
      <AdminWorkspace />
    </SidebarProvider>
  );
}
