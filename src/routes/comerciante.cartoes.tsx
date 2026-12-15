import { createFileRoute, Link } from "@tanstack/react-router";
import { CreditCard, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { EmptyState, NoEstablishment, PageHeader, TextField } from "@/components/app/bits";
import { LoyaltyCard } from "@/components/app/loyalty-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { THEMES } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { createProgram, MAX_STAMPS, MIN_STAMPS, setProgramActive } from "@/lib/loyalty";
import { currentEstablishment } from "@/lib/selectors";
import { attempt, run, useAppData } from "@/lib/store";
import type { CardTheme, Establishment, Reward } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/comerciante/cartoes")({
  head: () =>
    pageHead("Cartões fidelidade — Selly", "Crie cartões fidelidade personalizados para o seu estabelecimento."),
  component: Cartoes,
});

function NewProgramDialog({ establishment, rewards }: { establishment: Establishment; rewards: Reward[] }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [stamps, setStamps] = useState("10");
  const [rewardId, setRewardId] = useState(rewards[0]?.id ?? "");
  const [theme, setTheme] = useState<CardTheme>("tinta");
  const stampsRequired = Number(stamps);
  const preview = Number.isInteger(stampsRequired)
    ? Math.min(Math.max(stampsRequired, MIN_STAMPS), MAX_STAMPS)
    : MIN_STAMPS;

  function submit(event: FormEvent) {
    event.preventDefault();
    const ok = attempt(
      () =>
        run((data) =>
          createProgram(data, {
            establishmentId: establishment.id,
            name,
            description,
            stampsRequired,
            rewardId,
            theme,
          }),
        ),
      "Cartão criado.",
    );
    if (ok) {
      setOpen(false);
      setName("");
      setDescription("");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-11 rounded-full px-6">
          <Plus /> Novo cartão
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Novo cartão fidelidade</DialogTitle>
          <DialogDescription>Defina os selos, a recompensa e a cor do cartão.</DialogDescription>
        </DialogHeader>
        {rewards.length === 0 ? (
          <p className="text-sm">
            Cadastre primeiro uma recompensa em{" "}
            <Link to="/comerciante/recompensas" className="font-medium underline">
              Prêmios
            </Link>
            .
          </p>
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <LoyaltyCard
              establishmentName={establishment.name}
              programName={name || "Nome do cartão"}
              rewardName={rewards.find((r) => r.id === rewardId)?.name ?? "Recompensa"}
              theme={theme}
              stamps={Math.min(3, preview)}
              stampsRequired={preview}
            />
            <TextField id="cartao-nome" label="Nome do cartão" value={name} onChange={setName} required />
            <TextField id="cartao-regra" label="Como se ganha um selo" value={description} onChange={setDescription} placeholder="Ex.: um selo a cada café" />
            <div className="grid grid-cols-2 gap-3">
              <TextField id="cartao-selos" label={`Selos (${MIN_STAMPS} a ${MAX_STAMPS})`} type="number" value={stamps} onChange={setStamps} required />
              <div className="grid gap-1.5">
                <Label htmlFor="cartao-recompensa">Recompensa</Label>
                <Select value={rewardId} onValueChange={setRewardId}>
                  <SelectTrigger id="cartao-recompensa" className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {rewards.map((reward) => (
                      <SelectItem key={reward.id} value={reward.id}>
                        {reward.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Cor</legend>
              <div className="flex gap-3">
                {THEMES.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    data-theme={option.id}
                    aria-label={option.name}
                    aria-pressed={theme === option.id}
                    onClick={() => setTheme(option.id)}
                    className={cn(
                      "loyalty-card size-10 rounded-full border-2 border-background outline-2 outline-transparent",
                      theme === option.id && "outline-foreground",
                    )}
                  />
                ))}
              </div>
            </fieldset>
            <Button type="submit" className="h-11 rounded-full">
              Criar cartão
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Cartoes() {
  const data = useAppData();
  const establishment = currentEstablishment(data);
  if (!establishment) return <NoEstablishment />;
  const programs = data.programs.filter((p) => p.establishmentId === establishment.id);
  const rewards = data.rewards.filter((r) => r.establishmentId === establishment.id && r.active);
  return (
    <>
      <PageHeader
        title="Cartões"
        subtitle="Os modelos de cartão fidelidade do seu estabelecimento."
        action={<NewProgramDialog establishment={establishment} rewards={rewards} />}
      />
      {programs.length === 0 ? (
        <EmptyState icon={CreditCard} title="Nenhum cartão criado" text="Crie seu primeiro cartão fidelidade para começar a dar selos." />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2">
          {programs.map((program) => {
            const holders = data.cards.filter((c) => c.programId === program.id).length;
            return (
              <li key={program.id}>
                <LoyaltyCard
                  establishmentName={establishment.name}
                  programName={program.name}
                  rewardName={data.rewards.find((r) => r.id === program.rewardId)?.name ?? "—"}
                  theme={program.theme}
                  stamps={0}
                  stampsRequired={program.stampsRequired}
                  className={program.active ? "" : "opacity-50"}
                />
                <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-1">
                  <p className="truncate text-sm text-muted-foreground">
                    {holders} {holders === 1 ? "cliente" : "clientes"} · {program.description || "sem regra descrita"}
                  </p>
                  <label className="flex shrink-0 items-center gap-2 text-sm">
                    {program.active ? "Ativo" : "Pausado"}
                    <Switch
                      checked={program.active}
                      onCheckedChange={(active) => run((d) => setProgramActive(d, program.id, active))}
                      aria-label={`Cartão ${program.name} ativo`}
                    />
                  </label>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
