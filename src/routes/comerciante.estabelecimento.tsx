import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/app/bits";
import { EstablishmentForm } from "@/components/app/establishment-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatDate, formatMoney, planOf, statusOf } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { registerEstablishment, updateEstablishment } from "@/lib/loyalty";
import { currentEstablishment } from "@/lib/selectors";
import { attempt, run, setSession, useAppData } from "@/lib/store";

export const Route = createFileRoute("/comerciante/estabelecimento")({
  head: () =>
    pageHead("Meu estabelecimento — Selly", "Cadastre e gerencie os dados do seu estabelecimento."),
  component: Estabelecimento,
});

function Estabelecimento() {
  const data = useAppData();
  const establishment = currentEstablishment(data);
  const [open, setOpen] = useState(false);

  const newForm = (
    <EstablishmentForm
      idPrefix="novo"
      submitLabel="Cadastrar estabelecimento"
      onSubmit={(input) => {
        const ok = attempt(() => {
          const result = run((d) => registerEstablishment(d, input));
          setSession({ establishmentId: result.establishment.id });
        }, "Estabelecimento cadastrado.");
        if (ok) setOpen(false);
      }}
    />
  );

  if (!establishment) {
    return (
      <>
        <PageHeader title="Cadastrar estabelecimento" subtitle="Leva um minuto. Você começa no plano Grátis, em teste." />
        <div className="rounded-2xl border bg-card p-5">{newForm}</div>
      </>
    );
  }

  const plan = planOf(establishment.plan);
  const status = statusOf(establishment.subscriptionStatus);
  return (
    <>
      <PageHeader
        title="Estabelecimento"
        subtitle={`Na Selly desde ${formatDate(establishment.createdAt)}`}
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="h-11 rounded-full px-6">
                <Plus /> Novo estabelecimento
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[92vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Novo estabelecimento</DialogTitle>
                <DialogDescription>Começa no plano Grátis, em período de teste.</DialogDescription>
              </DialogHeader>
              {newForm}
            </DialogContent>
          </Dialog>
        }
      />
      <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border bg-card p-4">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">Assinatura</p>
          <p className="font-medium">
            Plano {plan.name} · {plan.price === 0 ? "sem custo" : `${formatMoney(plan.price)}/mês`}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${status.tone}`}>
          {status.name}
        </span>
      </div>
      <div className="rounded-2xl border bg-card p-5">
        <EstablishmentForm
          key={establishment.id}
          idPrefix="editar"
          initial={{
            name: establishment.name,
            category: establishment.category,
            address: establishment.address,
            phone: establishment.phone,
            ownerName: establishment.ownerName,
            email: establishment.email,
          }}
          submitLabel="Salvar alterações"
          onSubmit={(input) =>
            attempt(() => run((d) => updateEstablishment(d, establishment.id, input)), "Dados salvos.")
          }
        />
      </div>
    </>
  );
}
