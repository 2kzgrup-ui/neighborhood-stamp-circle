import { createFileRoute, Link } from "@tanstack/react-router";
import { Gift, UserPlus } from "lucide-react";
import { EmptyState, MissingProfile, PageHeader } from "@/components/app/bits";
import { pageHead } from "@/lib/head";
import { cardViews, currentCustomer, type CardView } from "@/lib/selectors";
import { useAppData } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/cliente/recompensas")({
  head: () =>
    pageHead("Minhas recompensas — Selly", "Recompensas prontas para resgatar e as que estão a caminho."),
  component: Recompensas,
});

function RewardRow({ view }: { view: CardView }) {
  const percent = Math.round((view.card.stamps / view.program.stampsRequired) * 100);
  return (
    <li>
      <Link
        to="/cliente/cartao/$cardId"
        params={{ cardId: view.card.id }}
        className="block rounded-2xl border bg-card p-4 transition-colors hover:border-foreground"
      >
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
          <div className="min-w-0">
            <p className="truncate font-medium">{view.reward.name}</p>
            <p className="truncate text-sm text-muted-foreground">
              {view.establishment.name} · {view.program.name}
            </p>
          </div>
          <span
            className={
              view.complete
                ? "shrink-0 rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-brand-foreground"
                : "shrink-0 text-sm tabular-nums text-muted-foreground"
            }
          >
            {view.complete ? "Disponível" : `${view.card.stamps}/${view.program.stampsRequired}`}
          </span>
        </div>
        {!view.complete && (
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
          </div>
        )}
      </Link>
    </li>
  );
}

function Recompensas() {
  const data = useAppData();
  const customer = currentCustomer(data);
  if (!customer) {
    return (
      <MissingProfile
        icon={UserPlus}
        title="Faça seu cadastro"
        text="Cadastre-se para acompanhar suas recompensas."
        to="/cliente/cadastro"
        cta="Cadastrar"
      />
    );
  }
  const views = cardViews(data).filter((view) => view.customer.id === customer.id);
  const ready = views.filter((view) => view.complete);
  const progress = views.filter((view) => !view.complete).sort((a, b) => a.remaining - b.remaining);
  return (
    <>
      <PageHeader title="Recompensas" subtitle="Mostre o cartão completo no balcão para resgatar." />
      {views.length === 0 ? (
        <EmptyState icon={Gift} title="Nenhuma recompensa ainda" text="Suas recompensas aparecem aqui quando você tiver cartões." />
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-lg font-semibold">Disponíveis agora</h2>
            {ready.length === 0 ? (
              <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                Complete um cartão para liberar sua primeira recompensa.
              </p>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {ready.map((view) => (
                  <RewardRow key={view.card.id} view={view} />
                ))}
              </ul>
            )}
          </section>
          {progress.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-semibold">A caminho</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {progress.map((view) => (
                  <RewardRow key={view.card.id} view={view} />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </>
  );
}
