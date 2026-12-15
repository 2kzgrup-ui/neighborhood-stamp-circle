import { createFileRoute, Link } from "@tanstack/react-router";
import { Gift, UserPlus, Wallet } from "lucide-react";
import { EmptyState, MissingProfile, PageHeader } from "@/components/app/bits";
import { cardProps, LoyaltyCard } from "@/components/app/loyalty-card";
import { pageHead } from "@/lib/head";
import { cardViews, currentCustomer } from "@/lib/selectors";
import { useAppData } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/cliente/")({
  head: () =>
    pageHead("Minha carteira — Selly", "Seus cartões fidelidade e selos acumulados em um só lugar."),
  component: Carteira,
});

function Carteira() {
  const data = useAppData();
  const customer = currentCustomer(data);
  if (!customer) {
    return (
      <MissingProfile
        icon={UserPlus}
        title="Faça seu cadastro"
        text="Com o cadastro, os comércios conseguem emitir cartões fidelidade para você."
        to="/cliente/cadastro"
        cta="Cadastrar"
      />
    );
  }
  const views = cardViews(data).filter((view) => view.customer.id === customer.id);
  const ready = views.filter((view) => view.complete).length;
  return (
    <>
      <PageHeader
        title={`Olá, ${customer.name.split(" ")[0] ?? customer.name}`}
        subtitle={`${views.length} ${views.length === 1 ? "cartão" : "cartões"} na sua carteira`}
      />
      {ready > 0 && (
        <Link
          to="/cliente/recompensas"
          className="mb-6 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-2xl bg-brand p-4 text-brand-foreground"
        >
          <Gift className="size-5" />
          <span className="font-medium">
            {ready === 1 ? "Você tem 1 recompensa pronta" : `Você tem ${ready} recompensas prontas`} para
            resgatar
          </span>
        </Link>
      )}
      {views.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Sua carteira está vazia"
          text={`Informe seu telefone (${customer.phone}) em um comércio participante para receber seu primeiro cartão. Já recebeu um no balcão? Vincule pelo código em Cadastro.`}
        />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2">
          {views.map((view) => (
            <li key={view.card.id}>
              <Link
                to="/cliente/cartao/$cardId"
                params={{ cardId: view.card.id }}
                className="block rounded-3xl transition-transform hover:-translate-y-1"
              >
                <LoyaltyCard {...cardProps(view)} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
