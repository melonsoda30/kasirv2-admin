import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getRouteApi, Outlet, useLocation, useRouter } from "@tanstack/react-router";
import { AppSidebar } from "../components/AppSidebar";
import { Topbar, type TopbarPopover } from "../components/Topbar";
import { Icon } from "../components/admin/Icon";
import { ProfileDrawer } from "../components/admin/ProfileDrawer";
import type { Panel } from "../components/admin/AdminDrawer";
import { useSidebar } from "../components/ui/sidebar-context";
import { SidebarProvider } from "../components/ui/sidebar";
import { adminRouteIds, paths } from "../routes";
import { AdminOutletContext, type AdminOutlet } from "../state/admin-outlet";
import { endSession, type AdminIdentity } from "../state/auth-session";
import { readDemoData, saveDemoData } from "../state/demo-data";

const adminRoute = getRouteApi(adminRouteIds.layout);
const demoAdmin: AdminIdentity = {
  username: "demo",
  fullname: "Admin Demo",
  email: "",
  role: "Demo",
};

const AdminDrawer = lazy(() =>
  import("../components/admin/AdminDrawer").then((module) => ({
    default: module.AdminDrawer,
  })),
);

type WorkspacePanel = Panel | { type: "profile" };

declare module "@tanstack/react-router" {
  interface HistoryState {
    fromCustomerList?: boolean;
    panel?: WorkspacePanel;
  }
}

function AdminWorkspace() {
  const [data, setData] = useState(readDemoData);
  const [unread, setUnread] = useState(true);
  const [toast, setToast] = useState("");
  const [popoverEntry, setPopoverEntry] = useState<{
    key: string;
    name: TopbarPopover;
  } | null>(null);
  const main = useRef<HTMLElement>(null);
  const toastTimer = useRef<number>(undefined);
  const location = useLocation();
  const router = useRouter();
  const { admin } = adminRoute.useRouteContext();
  const queryClient = useQueryClient();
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

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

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

  function notify(message: string) {
    window.clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = window.setTimeout(() => setToast(""), 4000);
  }

  async function copy(key: string) {
    try {
      await navigator.clipboard.writeText(key);
      notify("Kode lisensi disalin.");
    } catch {
      notify("Penyalinan gagal. Pilih dan salin kode lisensi secara manual.");
    }
  }

  function signOut() {
    setOpenMobile(false);
    setPopover(null);
    void endSession();
    queryClient.clear();
    void router.navigate({ to: paths.login, replace: true });
  }

  function showNotifications() {
    setOpenMobile(false);
    setPopover("notifications");
  }

  const outlet: AdminOutlet = { data, openPanel, copy, notify };

  return (
    <>
      <a className="skip-link" href="#main-content">
        Ke konten utama
      </a>
      <AppSidebar
        admin={admin ?? demoAdmin}
        onProfile={() => {
          setOpenMobile(false);
          openPanel({ type: "profile" });
        }}
        onNotifications={showNotifications}
        onSignOut={signOut}
      />
      <div className="workspace">
        <Topbar
          licenses={data.licenses}
          unread={unread}
          popover={popover}
          onPopoverChange={setPopover}
        />
        <main className="content" ref={main} id="main-content" tabIndex={-1}>
          <AdminOutletContext.Provider value={outlet}>
            <Outlet />
          </AdminOutletContext.Provider>
        </main>
      </div>
      {panel?.type === "profile" && (
        <ProfileDrawer admin={admin ?? demoAdmin} close={closePanel} />
      )}
      {panel && panel.type !== "profile" && (
        <Suspense fallback={null}>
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
      {toast && (
        <div className="toast" role="status">
          <Icon name="check" />
          {toast}
          <button
            className="plain-icon"
            aria-label="Tutup pemberitahuan"
            onClick={() => setToast("")}
          >
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
    </>
  );
}

export default function AdminLayout() {
  return (
    <SidebarProvider className="app-shell">
      <AdminWorkspace />
    </SidebarProvider>
  );
}
