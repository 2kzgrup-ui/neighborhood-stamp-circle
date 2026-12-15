import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, MonitorSmartphone } from "lucide-react";
import { Logo } from "@/components/app/logo";
import { AccountMenu } from "@/components/app/account-menu";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { api, attempt, currentDeviceKey, useAppData } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/conta")({
  head: () => pageHead("Minha conta — Selly", "Seus dados de acesso e os dispositivos conectados."),
  component: Conta,
});

function Conta() {
  const data = useAppData();
  const thisDevice = currentDeviceKey();
  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <header className="mb-8 flex items-center justify-between">
        <Link to="/" aria-label="Selly, página inicial">
          <Logo />
        </Link>
        <AccountMenu />
      </header>
      <Button asChild variant="ghost" className="-ml-3 mb-2">
        <Link to="/">
          <ArrowLeft /> Início
        </Link>
      </Button>
      <h1 className="text-3xl font-semibold">Minha conta</h1>
      <dl className="mt-6 grid gap-4 rounded-2xl border bg-card p-5 sm:grid-cols-2">
        <div className="min-w-0">
          <dt className="text-sm text-muted-foreground">Nome</dt>
          <dd className="truncate font-medium">{data.user.name || "—"}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-sm text-muted-foreground">E-mail</dt>
          <dd className="truncate font-medium">{data.user.email}</dd>
        </div>
      </dl>

      <h2 className="mb-3 mt-10 text-lg font-semibold">Dispositivos</h2>
      <ul className="divide-y rounded-2xl border bg-card">
        {data.devices.map((device) => (
          <li key={device.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-4">
            <MonitorSmartphone className="size-5" />
            <div className="min-w-0">
              <p className="truncate font-medium">
                {device.label}
                {device.deviceKey === thisDevice && (
                  <span className="ml-2 rounded-full bg-brand px-2 py-0.5 text-xs text-brand-foreground">este</span>
                )}
              </p>
              <p className="text-xs text-muted-foreground">Último acesso: {formatDateTime(device.lastSeenAt)}</p>
            </div>
            {device.deviceKey !== thisDevice && (
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                onClick={() => void attempt(() => api.removeDevice(device.id), "Dispositivo removido.")}
              >
                Remover
              </Button>
            )}
          </li>
        ))}
        {data.devices.length === 0 && (
          <li className="p-6 text-center text-sm text-muted-foreground">Nenhum dispositivo registrado ainda.</li>
        )}
      </ul>
    </div>
  );
}
