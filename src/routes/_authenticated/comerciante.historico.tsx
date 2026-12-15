import { createFileRoute, Link } from "@tanstack/react-router";
import { MovementList, NoEstablishment, PageHeader } from "@/components/app/bits";
import { MOVEMENT_LABELS } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { currentEstablishment } from "@/lib/selectors";
import { useAppData } from "@/lib/store";
import type { MovementType } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/comerciante/historico")({
  validateSearch: (search: Record<string, unknown>): { tipo?: string } => {
    const tipo = search["tipo"];
    return typeof tipo === "string" && tipo ? { tipo } : {};
  },
  head: () =>
    pageHead("Histórico de movimentações — Selly", "Todos os selos, remoções e resgates do seu estabelecimento."),
  component: Historico,
});

const types = Object.keys(MOVEMENT_LABELS) as MovementType[];
const chip =
  "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium text-muted-foreground data-[on=true]:border-primary data-[on=true]:bg-primary data-[on=true]:text-primary-foreground";

function Historico() {
  const { tipo } = Route.useSearch();
  const data = useAppData();
  const establishment = currentEstablishment(data);
  if (!establishment) return <NoEstablishment />;
  const active = types.find((type) => type === tipo);
  const movements = data.movements.filter(
    (m) => m.establishmentId === establishment.id && (!active || m.type === active),
  );
  return (
    <>
      <PageHeader title="Histórico" subtitle="As movimentações mais recentes do estabelecimento." />
      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1">
        <Link to="/comerciante/historico" search={{}} data-on={!active} className={chip}>
          Todas
        </Link>
        {types.map((type) => (
          <Link key={type} to="/comerciante/historico" search={{ tipo: type }} data-on={active === type} className={chip}>
            {MOVEMENT_LABELS[type]}
          </Link>
        ))}
      </div>
      <MovementList data={data} movements={movements} show="cliente" />
    </>
  );
}
