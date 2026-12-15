import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { PageHeader, TextField } from "@/components/app/bits";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { formatDate, formatMoney, planOf, STAFF_ROLES, statusOf } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { currentEstablishment, myRole } from "@/lib/selectors";
import { api, attempt, selectEstablishment, useAppData } from "@/lib/store";
import type { AppData, Establishment, EstablishmentInput, StaffRole } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/comerciante/estabelecimento")({
  head: () =>
    pageHead("Meu estabelecimento — Selly", "Cadastre e gerencie os dados e a equipe do seu estabelecimento."),
  component: Estabelecimento,
});

function Team({ data, establishment }: { data: AppData; establishment: Establishment }) {
  const isOwner = myRole(data, establishment.id) === "owner";
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("attendant");
  const team = data.staff.filter((s) => s.establishmentId === establishment.id);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (await attempt(() => api.addStaff(establishment.id, email, role), "Funcionário adicionado.")) {
      setEmail("");
    }
  }

  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold">Equipe</h2>
      <p className="mb-3 mt-1 text-sm text-muted-foreground">
        Atendentes dão selos e resgatam recompensas. Gerentes também removem selos e editam cartões e
        recompensas. Só o responsável gerencia a equipe.
      </p>
      <ul className="divide-y rounded-2xl border bg-card">
        {team.map((member) => (
          <li key={member.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{member.displayName || member.email}</p>
              <p className="truncate text-sm text-muted-foreground">
                {STAFF_ROLES[member.role]} · {member.email}
              </p>
            </div>
            {isOwner && member.role !== "owner" ? (
              <label className="flex shrink-0 items-center gap-2 text-sm">
                {member.active ? "Ativo" : "Inativo"}
                <Switch
                  checked={member.active}
                  onCheckedChange={(active) => void attempt(() => api.setStaffActive(member.id, active))}
                  aria-label={`${member.displayName || member.email} ativo`}
                />
              </label>
            ) : (
              !member.active && <span className="text-sm text-muted-foreground">Inativo</span>
            )}
          </li>
        ))}
      </ul>
      {isOwner && (
        <form
          onSubmit={(event) => void submit(event)}
          className="mt-4 grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_11rem_auto] sm:items-end"
        >
          <TextField id="equipe-email" label="E-mail da conta do funcionário" type="email" value={email} onChange={setEmail} required />
          <div className="grid gap-1.5">
            <Label htmlFor="equipe-funcao">Função</Label>
            <Select value={role} onValueChange={(value) => setRole(value as StaffRole)}>
              <SelectTrigger id="equipe-funcao" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="attendant">{STAFF_ROLES.attendant}</SelectItem>
                <SelectItem value="manager">{STAFF_ROLES.manager}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="h-11 rounded-full px-6">
            Adicionar
          </Button>
        </form>
      )}
    </section>
  );
}

function Estabelecimento() {
  const data = useAppData();
  const establishment = currentEstablishment(data);
  const [open, setOpen] = useState(false);

  async function create(input: EstablishmentInput) {
    const ok = await attempt(async () => {
      selectEstablishment(await api.createEstablishment(input));
    }, "Estabelecimento cadastrado.");
    if (ok) setOpen(false);
  }

  const newForm = (
    <EstablishmentForm idPrefix="novo" submitLabel="Cadastrar estabelecimento" onSubmit={(input) => void create(input)} />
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
  const canEdit = myRole(data, establishment.id) !== "attendant";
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
      {canEdit ? (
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
              void attempt(() => api.updateEstablishment(establishment.id, input), "Dados salvos.")
            }
          />
        </div>
      ) : (
        <p className="rounded-2xl border bg-card p-5 text-sm text-muted-foreground">
          Apenas o responsável ou um gerente pode editar os dados de {establishment.name}.
        </p>
      )}
      <Team data={data} establishment={establishment} />
    </>
  );
}
