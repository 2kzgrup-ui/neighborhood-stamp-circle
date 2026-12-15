import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CreditCard, Gift, MapPin } from "lucide-react";
import { EmptyState, IntegrationsPanel, MovementList } from "@/components/app/bits";
import { cardProps, LoyaltyCard } from "@/components/app/loyalty-card";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { cardViews } from "@/lib/selectors";
import { useAppData } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/cliente/cartao/$cardId")({
  head: () => pageHead("Cartão fidelidade — Selly", "Selos, recompensa e histórico deste cartão."),
  component: CartaoPage,
});

function CartaoPage() {
  const { cardId } = Route.useParams();
  const data = useAppData();
  const view = cardViews(data).find(
    (item) => item.card.id === cardId && item.customer.id === data.session.customerId,
  );
  const back = (
    <Button asChild variant="ghost" className="-ml-3 mb-4">
      <Link to="/cliente">
        <ArrowLeft /> Carteira
      </Link>
    </Button>
  );
  if (!view) {
    return (
      <>
        {back}
        <EmptyState icon={CreditCard} title="Cartão não encontrado" text="Este cartão não está na sua carteira." />
      </>
    );
  }
  const movements = data.movements.filter((m) => m.cardId === view.card.id);
  return (
    <>
      {back}
      <div className="grid gap-8 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
        <div>
          <LoyaltyCard {...cardProps(view)} />
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Código do cartão: <span className="font-mono font-medium text-foreground">{view.card.code}</span>
          </p>
        </div>
        <div className="min-w-0 space-y-6">
          <section className="rounded-2xl border bg-card p-5">
            <h1 className="text-2xl font-semibold">{view.program.name}</h1>
            <p className="mt-1 text-muted-foreground">{view.program.description}</p>
            <p className="mt-4 flex items-center gap-2 text-sm">
              <MapPin className="size-4 shrink-0" /> {view.establishment.name} · {view.establishment.address}
            </p>
            <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl bg-secondary p-4">
              <Gift className="mt-0.5 size-5" />
              <div className="min-w-0">
                <p className="font-medium">{view.reward.name}</p>
                <p className="text-sm text-muted-foreground">
                  {view.complete
                    ? "Cartão completo! Peça o resgate no balcão."
                    : `Faltam ${view.remaining} ${view.remaining === 1 ? "selo" : "selos"} para ganhar.`}
                </p>
                {view.card.redeemedCount > 0 && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Já resgatada {view.card.redeemedCount}x
                  </p>
                )}
              </div>
            </div>
          </section>
          <section>
            <h2 className="mb-3 text-lg font-semibold">Histórico</h2>
            <MovementList data={data} movements={movements} show="estabelecimento" />
          </section>
          <section>
            <h2 className="text-lg font-semibold">Levar o cartão com você</h2>
            <p className="mb-3 mt-1 text-sm text-muted-foreground">
              Estas opções estão planejadas e ainda não funcionam.
            </p>
            <IntegrationsPanel />
          </section>
        </div>
      </div>
    </>
  );
}
