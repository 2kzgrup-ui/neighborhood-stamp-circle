import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, StatCard } from "@/components/app/bits";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatMoney, planOf, PLANS, statusOf, SUBSCRIPTION_STATUSES } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { api, attempt, useAppData } from "@/lib/store";
import type { PlanId, SubscriptionStatus } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/admin/assinaturas")({
  head: () =>
    pageHead("Assinaturas — Selly", "Controle o plano e a situação da assinatura de cada estabelecimento."),
  component: Assinaturas,
});

function Assinaturas() {
  const data = useAppData();
  const count = (status: SubscriptionStatus) =>
    data.establishments.filter((e) => e.subscriptionStatus === status).length;
  const revenue = data.establishments
    .filter((e) => e.active && e.subscriptionStatus === "ativa")
    .reduce((sum, e) => sum + planOf(e.plan).price, 0);
  return (
    <>
      <PageHeader title="Assinaturas" subtitle="Plano e situação de cada estabelecimento." />
      <p className="mb-5 rounded-2xl bg-secondary p-4 text-sm text-muted-foreground">
        A cobrança ainda não está conectada: aqui você controla o plano e a situação manualmente.
        Nenhum pagamento é processado.
      </p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Receita mensal prevista" value={formatMoney(revenue)} highlight />
        <StatCard label="Ativas" value={count("ativa")} />
        <StatCard label="Em teste" value={count("teste")} />
        <StatCard label="Atrasadas" value={count("atrasada")} />
      </div>
      <ul className="mt-8 grid gap-3">
        {data.establishments.map((e) => {
          const status = statusOf(e.subscriptionStatus);
          const plan = planOf(e.plan);
          return (
            <li key={e.id} className="rounded-2xl border bg-card p-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{e.name}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {plan.price === 0 ? "Sem custo" : `${formatMoney(plan.price)}/mês`}
                    {!e.active && " · estabelecimento suspenso"}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${status.tone}`}>
                  {status.name}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:max-w-md">
                <Select value={e.plan} onValueChange={(value) =>
                    void attempt(() => api.adminSetSubscription(e.id, value as PlanId, e.subscriptionStatus))
                  }>
                  <SelectTrigger aria-label={`Plano de ${e.name}`} className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PLANS.map((option) => (
                      <SelectItem key={option.id} value={option.id}>
                        Plano {option.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={e.subscriptionStatus}
                  onValueChange={(value) =>
                    void attempt(() => api.adminSetSubscription(e.id, e.plan, value as SubscriptionStatus))
                  }
                >
                  <SelectTrigger aria-label={`Situação de ${e.name}`} className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SUBSCRIPTION_STATUSES.map((option) => (
                      <SelectItem key={option.id} value={option.id}>
                        {option.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
