import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { Gift, UserPlus, Wallet } from "lucide-react";
import { AreaShell, type NavItem } from "@/components/app/area-shell";
import { Switcher } from "@/components/app/bits";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { setSession, useAppData } from "@/lib/store";

export const Route = createFileRoute("/cliente")({ component: ClienteLayout });

const nav: NavItem[] = [
  { to: "/cliente", label: "Carteira", icon: Wallet, exact: true },
  { to: "/cliente/recompensas", label: "Recompensas", icon: Gift },
  { to: "/cliente/cadastro", label: "Cadastro", icon: UserPlus },
];

function ClienteLayout() {
  const data = useAppData();
  return (
    <AreaShell
      area="Área do cliente"
      nav={nav}
      headerRight={
        <Switcher
          label="Trocar de cliente"
          items={data.customers}
          currentId={data.session.customerId}
          onSelect={(customerId) => setSession({ customerId })}
          footer={
            <DropdownMenuItem asChild>
              <Link to="/cliente/cadastro">
                <UserPlus /> Novo cadastro
              </Link>
            </DropdownMenuItem>
          }
        />
      }
    >
      <Outlet />
    </AreaShell>
  );
}
