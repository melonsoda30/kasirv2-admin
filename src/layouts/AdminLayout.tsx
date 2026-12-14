import { SidebarProvider } from "../components/ui/sidebar";
import { AdminWorkspace } from "./AdminWorkspace";

export default function AdminLayout() {
  return (
    <SidebarProvider>
      <AdminWorkspace />
    </SidebarProvider>
  );
}
