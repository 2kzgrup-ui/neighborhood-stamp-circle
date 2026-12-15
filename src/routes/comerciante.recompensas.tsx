import { createFileRoute } from "@tanstack/react-router";
import { Gift, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { EmptyState, NoEstablishment, PageHeader, TextField } from "@/components/app/bits";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { pageHead } from "@/lib/head";
import { createReward, setRewardActive } from "@/lib/loyalty";
import { countMovements, currentEstablishment } from "@/lib/selectors";
import { attempt, run, useAppData } from "@/lib/store";

export const Route = createFileRoute("/comerciante/recompensas")({
  head: () =>
    pageHead("Recompensas — Selly", "Gerencie as recompensas oferecidas nos seus cartões fidelidade."),
  component: Recompensas,
});

function Recompensas() {
  const data = useAppData();
  const establishment = currentEstablishment(data);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  if (!establishment) return <NoEstablishment />;
  const establishmentId = establishment.id;
  const rewards = data.rewards.filter((r) => r.establishmentId === establishmentId);

  function submit(event: FormEvent) {
    event.preventDefault();
    const ok = attempt(
      () => run((d) => createReward(d, { establishmentId, name, description })),
      "Recompensa criada.",
    );
    if (ok) {
      setOpen(false);
      setName("");
      setDescription("");
    }
  }

  return (
    <>
      <PageHeader
        title="Recompensas"
        subtitle={`${countMovements(data, "recompensa_resgatada", establishmentId)} resgates até agora.`}
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="h-11 rounded-full px-6">
                <Plus /> Nova recompensa
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nova recompensa</DialogTitle>
                <DialogDescription>O que o cliente ganha ao completar um cartão.</DialogDescription>
              </DialogHeader>
              <form onSubmit={submit} className="grid gap-4">
                <TextField id="recompensa-nome" label="Nome" value={name} onChange={setName} placeholder="Ex.: Café grátis" required />
                <TextField id="recompensa-detalhe" label="Detalhes (opcional)" value={description} onChange={setDescription} />
                <Button type="submit" className="h-11 rounded-full">
                  Criar recompensa
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        }
      />
      {rewards.length === 0 ? (
        <EmptyState icon={Gift} title="Nenhuma recompensa" text="Crie uma recompensa para usar nos seus cartões." />
      ) : (
        <ul className="divide-y rounded-2xl border bg-card">
          {rewards.map((reward) => {
            const used = data.programs.filter((p) => p.rewardId === reward.id).map((p) => p.name);
            return (
              <li key={reward.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">{reward.name}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {[reward.description, used.length ? `Usada em: ${used.join(", ")}` : "Sem cartão"]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <label className="flex shrink-0 items-center gap-2 text-sm">
                  {reward.active ? "Ativa" : "Inativa"}
                  <Switch
                    checked={reward.active}
                    onCheckedChange={(active) => run((d) => setRewardActive(d, reward.id, active))}
                    aria-label={`Recompensa ${reward.name} ativa`}
                  />
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
