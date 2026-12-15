import { Link } from "@tanstack/react-router";
import { ArrowLeftRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "./logo";

export type NavTo =
  | "/cliente"
  | "/cliente/recompensas"
  | "/cliente/cadastro"
  | "/comerciante"
  | "/comerciante/clientes"
  | "/comerciante/cartoes"
  | "/comerciante/recompensas"
  | "/comerciante/historico"
  | "/comerciante/estabelecimento"
  | "/admin"
  | "/admin/estabelecimentos"
  | "/admin/clientes"
  | "/admin/assinaturas";

export interface NavItem {
  to: NavTo;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

export function AreaShell({
  area,
  nav,
  headerRight,
  children,
}: {
  area: string;
  nav: NavItem[];
  headerRight?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r bg-sidebar p-4 md:flex">
        <Link to="/" className="px-2" aria-label="Selly, página inicial">
          <Logo />
        </Link>
        <p className="mt-8 px-3 text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {area}
        </p>
        <nav className="mt-2 flex flex-col gap-1" aria-label={area}>
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact ?? false }}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground"
            >
              <item.icon className="size-4 shrink-0" />
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          to="/"
          className="mt-auto flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <ArrowLeftRight className="size-4" />
          Trocar de área
        </Link>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-md">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 md:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Link to="/" className="shrink-0 md:hidden" aria-label="Selly, página inicial">
                <Logo compact />
              </Link>
              <span className="truncate text-sm font-medium text-muted-foreground">{area}</span>
            </div>
            {headerRight}
          </div>
        </header>
        <p className="border-b bg-secondary px-4 py-2 text-center text-xs text-muted-foreground md:px-8">
          Demonstração: os dados ficam salvos só neste navegador. Login e pagamentos ainda não
          estão conectados.
        </p>
        <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-6 md:px-8 md:pb-16 md:pt-10">
          {children}
        </main>
      </div>

      <nav
        aria-label={`${area}, navegação`}
        className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <div
          className="grid"
          style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))` }}
        >
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact ?? false }}
              className="flex min-w-0 flex-col items-center gap-1 px-1 py-2.5 text-[0.68rem] font-medium text-muted-foreground data-[status=active]:text-foreground"
            >
              <item.icon className="size-5" />
              <span className="max-w-full truncate">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
