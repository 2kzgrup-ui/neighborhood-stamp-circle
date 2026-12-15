import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { CreditCard, Gift, History, LayoutDashboard, Plus, Store, Users } from "lucide-react";
import { AreaShell, type NavItem } from "@/components/app/area-shell";
import { Switcher } from "@/components/app/bits";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { currentEstablishment, myEstablishments } from "@/lib/selectors";
import { selectEstablishment, useAppData } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/comerciante")({ component: ComercianteLayout });

const nav: NavItem[] = [
  { to: "/comerciante", label: "Painel", icon: LayoutDashboard, exact: true },
  { to: "/comerciante/clientes", label: "Clientes", icon: Users },
  { to: "/comerciante/cartoes", label: "Cartões", icon: CreditCard },
  { to: "/comerciante/recompensas", label: "Prêmios", icon: Gift },
  { to: "/comerciante/historico", label: "Histórico", icon: History },
  { to: "/comerciante/estabelecimento", label: "Loja", icon: Store },
];

function ComercianteLayout() {
  const data = useAppData();
  const establishment = currentEstablishment(data);
  return (
    <AreaShell
      area="Área do comerciante"
      nav={nav}
      headerRight={
        <Switcher
          label="Trocar de estabelecimento"
          items={myEstablishments(data)}
          currentId={data.session.establishmentId}
          onSelect={selectEstablishment}
          footer={
            <DropdownMenuItem asChild>
              <Link to="/comerciante/estabelecimento">
                <Plus /> Novo estabelecimento
              </Link>
            </DropdownMenuItem>
          }
        />
      }
    >
      {establishment && !establishment.active && (
        <p className="mb-6 rounded-2xl bg-destructive/10 p-4 text-sm font-medium text-destructive">
          Este estabelecimento foi suspenso pela administração. Selos e cartões não podem ser
          movimentados.
        </p>
      )}
      <Outlet />
    </AreaShell>
  );
}
