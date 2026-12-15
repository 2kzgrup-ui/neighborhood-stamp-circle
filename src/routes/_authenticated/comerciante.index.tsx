import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { MovementList, NoEstablishment, PageHeader, StatCard } from "@/components/app/bits";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { cardViews, countMovements, currentEstablishment } from "@/lib/selectors";
import { useAppData } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/comerciante/")({
  head: () =>
    pageHead("Painel do comerciante — Selly", "Resumo de clientes, selos e recompensas do seu estabelecimento."),
  component: Painel,
});

function Painel() {
  const data = useAppData();
  const establishment = currentEstablishment(data);
  if (!establishment) return <NoEstablishment />;
  const views = cardViews(data).filter((view) => view.establishment.id === establishment.id);
  const customers = new Set(views.map((view) => view.customer.id)).size;
  const ready = views.filter((view) => view.complete).length;
  const movements = data.movements.filter((m) => m.establishmentId === establishment.id).slice(0, 6);
  return (
    <>
      <PageHeader
        title={establishment.name}
        subtitle={`${establishment.category} · ${establishment.address || "sem endereço"}`}
        action={
          <Button asChild className="h-11 rounded-full px-6">
            <Link to="/comerciante/clientes">
              Dar selo a um cliente <ArrowRight />
            </Link>
          </Button>
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Clientes" value={customers} hint={`${views.length} cartões emitidos`} />
        <StatCard label="Selos concedidos" value={countMovements(data, "selo_adicionado", establishment.id)} />
        <StatCard label="Recompensas resgatadas" value={countMovements(data, "recompensa_resgatada", establishment.id)} />
        <StatCard label="Prontas para resgate" value={ready} highlight />
      </div>
      <div className="mb-3 mt-10 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Últimas movimentações</h2>
        <Link to="/comerciante/historico" className="text-sm font-medium underline-offset-4 hover:underline">
          Ver histórico
        </Link>
      </div>
      <MovementList data={data} movements={movements} show="cliente" />
    </>
  );
}
