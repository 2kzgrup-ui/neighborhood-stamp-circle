import { createFileRoute, Outlet } from "@tanstack/react-router";
import { LayoutDashboard, Receipt, Store, Users } from "lucide-react";
import { AreaShell, type NavItem } from "@/components/app/area-shell";

export const Route = createFileRoute("/admin")({ component: AdminLayout });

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
