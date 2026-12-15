import { createFileRoute } from "@tanstack/react-router";
import { IntegrationsPanel, MovementList, PageHeader, StatCard } from "@/components/app/bits";
import { Button } from "@/components/ui/button";
import { formatMoney, planOf } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { countMovements } from "@/lib/selectors";
import { resetData, useAppData } from "@/lib/store";

export const Route = createFileRoute("/admin/")({
  head: () =>
    pageHead("Indicadores da plataforma — Selly", "Visão geral de estabelecimentos, clientes, selos e assinaturas."),
  component: Indicadores,
});

function Indicadores() {
  const data = useAppData();
  const active = data.establishments.filter((e) => e.active);
  const revenue = active
    .filter((e) => e.subscriptionStatus === "ativa")
    .reduce((sum, e) => sum + planOf(e.plan).price, 0);
  const ranking = data.establishments
    .map((e) => ({
      establishment: e,
      stamps: countMovements(data, "selo_adicionado", e.id),
      cards: data.cards.filter((c) => c.establishmentId === e.id).length,
    }))
    .sort((a, b) => b.stamps - a.stamps);
  const top = Math.max(1, ...ranking.map((row) => row.stamps));
  return (
    <>
      <PageHeader title="Indicadores" subtitle="Visão geral da plataforma." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <StatCard label="Receita mensal prevista" value={formatMoney(revenue)} hint="Soma dos planos com assinatura ativa" highlight />
        <StatCard label="Estabelecimentos ativos" value={active.length} hint={`${data.establishments.length} cadastrados`} />
        <StatCard label="Clientes" value={data.customers.length} />
        <StatCard label="Cartões emitidos" value={data.cards.length} />
        <StatCard label="Selos concedidos" value={countMovements(data, "selo_adicionado")} />
        <StatCard label="Recompensas resgatadas" value={countMovements(data, "recompensa_resgatada")} />
      </div>

      <h2 className="mb-3 mt-10 text-lg font-semibold">Selos por estabelecimento</h2>
      <ul className="grid gap-4 rounded-2xl border bg-card p-5">
        {ranking.map((row) => (
          <li key={row.establishment.id}>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 text-sm">
              <span className="truncate font-medium">{row.establishment.name}</span>
              <span className="shrink-0 tabular-nums text-muted-foreground">
                {row.stamps} selos · {row.cards} cartões
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-primary" style={{ width: `${(row.stamps / top) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>

      <h2 className="mb-3 mt-10 text-lg font-semibold">Atividade recente</h2>
      <MovementList data={data} movements={data.movements.slice(0, 6)} show="estabelecimento" />

      <h2 className="mt-10 text-lg font-semibold">Integrações planejadas</h2>
      <p className="mb-3 mt-1 text-sm text-muted-foreground">
        A estrutura está pronta para recebê-las. Nenhuma está conectada ainda.
      </p>
      <IntegrationsPanel />

      <div className="mt-10 rounded-2xl border border-dashed p-5">
        <p className="text-sm text-muted-foreground">
          Os dados desta demonstração ficam salvos neste navegador. Você pode voltar aos dados de
          exemplo quando quiser.
        </p>
        <Button variant="outline" className="mt-3 rounded-full" onClick={resetData}>
          Restaurar dados de exemplo
        </Button>
      </div>
    </>
  );
}
