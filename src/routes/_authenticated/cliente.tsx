import { createFileRoute, Outlet } from "@tanstack/react-router";
import { Gift, UserPlus, Wallet } from "lucide-react";
import { AreaShell, type NavItem } from "@/components/app/area-shell";

export const Route = createFileRoute("/_authenticated/cliente")({ component: ClienteLayout });

const nav: NavItem[] = [
  { to: "/cliente", label: "Carteira", icon: Wallet, exact: true },
  { to: "/cliente/recompensas", label: "Recompensas", icon: Gift },
  { to: "/cliente/cadastro", label: "Cadastro", icon: UserPlus },
];

function ClienteLayout() {
  return (
    <AreaShell area="Área do cliente" nav={nav}>
      <Outlet />
    </AreaShell>
  );
}
