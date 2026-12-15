import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { LayoutDashboard, Receipt, Store, Users } from "lucide-react";
import { AreaShell, type NavItem } from "@/components/app/area-shell";
import { appDataOptions } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/admin")({
  // Hides the screens from non-admins; the database refuses their reads and writes regardless.
  beforeLoad: async ({ context }) => {
    const data = await context.queryClient.ensureQueryData(appDataOptions);
    if (!data.isAdmin) throw redirect({ to: "/" });
  },
  component: AdminLayout,
});

const nav: NavItem[] = [
  { to: "/admin", label: "Indicadores", icon: LayoutDashboard, exact: true },
  { to: "/admin/estabelecimentos", label: "Lojas", icon: Store },
  { to: "/admin/clientes", label: "Clientes", icon: Users },
  { to: "/admin/assinaturas", label: "Assinaturas", icon: Receipt },
];

function AdminLayout() {
  return (
    <AreaShell area="Administração" nav={nav}>
      <Outlet />
    </AreaShell>
  );
}
