import { createFileRoute, Link } from "@tanstack/react-router";
import { Gift, Minus, Plus, Search, UserPlus, Users } from "lucide-react";
import { useState, type FormEvent } from "react";
import { EmptyState, NoEstablishment, PageHeader, TextField } from "@/components/app/bits";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { pageHead } from "@/lib/head";
import {
  addStamp,
  findCustomerByPhone,
  issueCard,
  onlyDigits,
  redeemReward,
  registerCustomer,
  removeStamp,
} from "@/lib/loyalty";
import { cardViews, currentEstablishment, type CardView } from "@/lib/selectors";
import { attempt, run, useAppData } from "@/lib/store";
import type { Program } from "@/lib/types";

export const Route = createFileRoute("/comerciante/clientes")({
  head: () =>
    pageHead("Clientes — Selly", "Cadastre clientes no balcão, dê selos e resgate recompensas."),
  component: Clientes,
});

function NewCustomerDialog({ programs }: { programs: Program[] }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [programId, setProgramId] = useState(programs[0]?.id ?? "");

  function submit(event: FormEvent) {
    event.preventDefault();
    const ok = attempt(() => {
      run((data) => {
        const existing = findCustomerByPhone(data, phone);
        const base = existing
          ? { data, customer: existing }
          : registerCustomer(data, { name, phone, email });
        return issueCard(base.data, programId, base.customer.id);
      });
    }, "Cliente cadastrado e cartão emitido.");
    if (ok) {
      setOpen(false);
      setName("");
      setPhone("");
      setEmail("");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="h-11 rounded-full px-6">
          <UserPlus /> Cadastrar cliente
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cadastrar cliente no balcão</DialogTitle>
          <DialogDescription>
            Se o telefone já estiver na Selly, o cartão é emitido para o cadastro existente.
          </DialogDescription>
        </DialogHeader>
        {programs.length === 0 ? (
          <p className="text-sm">
            Crie primeiro um cartão fidelidade em{" "}
            <Link to="/comerciante/cartoes" className="font-medium underline">
              Cartões
            </Link>
            .
          </p>
        ) : (
          <form onSubmit={submit} className="grid gap-4">
            <TextField id="novo-nome" label="Nome" value={name} onChange={setName} required />
            <TextField id="novo-telefone" label="Telefone com DDD" type="tel" value={phone} onChange={setPhone} placeholder="(11) 90000-0000" required />
            <TextField id="novo-email" label="E-mail (opcional)" type="email" value={email} onChange={setEmail} />
            <div className="grid gap-1.5">
              <Label htmlFor="novo-cartao">Cartão a emitir</Label>
              <Select value={programId} onValueChange={setProgramId}>
                <SelectTrigger id="novo-cartao" className="h-11">
                  <SelectValue placeholder="Escolha um cartão" />
                </SelectTrigger>
                <SelectContent>
                  {programs.map((program) => (
                    <SelectItem key={program.id} value={program.id}>
                      {program.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="submit" className="h-11 rounded-full px-6">
                Cadastrar e emitir cartão
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Clientes() {
  const data = useAppData();
  const establishment = currentEstablishment(data);
  const [query, setQuery] = useState("");
  const [removing, setRemoving] = useState<CardView | null>(null);
  const [reason, setReason] = useState("");
  const [redeeming, setRedeeming] = useState<CardView | null>(null);
  if (!establishment) return <NoEstablishment />;

  const programs = data.programs.filter((p) => p.establishmentId === establishment.id && p.active);
  const views = cardViews(data).filter((view) => view.establishment.id === establishment.id);
  const term = query.trim().toLowerCase();
  const termDigits = onlyDigits(term);
  const groups = new Map<string, CardView[]>();
  for (const view of views) {
    const matches =
      !term ||
      view.customer.name.toLowerCase().includes(term) ||
      view.card.code.toLowerCase().includes(term) ||
      (termDigits.length > 0 && onlyDigits(view.customer.phone).includes(termDigits));
    if (!matches) continue;
    groups.set(view.customer.id, [...(groups.get(view.customer.id) ?? []), view]);
  }

  function confirmRemoval(event: FormEvent) {
    event.preventDefault();
    if (!removing) return;
    const cardId = removing.card.id;
    if (attempt(() => run((d) => removeStamp(d, cardId, reason)), "Selo removido.")) {
      setRemoving(null);
      setReason("");
    }
  }

  return (
    <>
      <PageHeader
        title="Clientes"
        subtitle="Dê selos, corrija lançamentos e resgate recompensas."
        action={<NewCustomerDialog programs={programs} />}
      />
      <div className="relative mb-5">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nome, telefone ou código do cartão"
          aria-label="Buscar cliente"
          className="h-12 rounded-full pl-10"
        />
      </div>

      {groups.size === 0 ? (
        <EmptyState
          icon={Users}
          title={term ? "Nenhum cliente encontrado" : "Nenhum cliente ainda"}
          text={term ? "Confira a busca ou cadastre o cliente." : "Cadastre o primeiro cliente para emitir um cartão."}
        />
      ) : (
        <ul className="grid gap-4">
          {[...groups.values()].map((cards) => {
            const customer = cards[0]?.customer;
            if (!customer) return null;
            const missing = programs.filter((p) => !cards.some((view) => view.program.id === p.id));
            return (
              <li key={customer.id} className="rounded-2xl border bg-card p-4">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold">{customer.name}</h2>
                    <p className="truncate text-sm text-muted-foreground">{customer.phone}</p>
                  </div>
                  {missing.length > 0 && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="rounded-full">
                          <Plus /> Cartão
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {missing.map((program) => (
                          <DropdownMenuItem
                            key={program.id}
                            onSelect={() =>
                              attempt(
                                () => run((d) => issueCard(d, program.id, customer.id)),
                                `Cartão ${program.name} emitido.`,
                              )
                            }
                          >
                            Emitir {program.name}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
                <ul className="mt-3 grid gap-2">
                  {cards.map((view) => (
                    <li
                      key={view.card.id}
                      className="flex flex-col gap-3 rounded-xl bg-secondary p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {view.program.name}{" "}
                          <span className="font-mono text-xs font-normal text-muted-foreground">
                            {view.card.code}
                          </span>
                        </p>
                        <p className="text-sm text-muted-foreground">
                          <span className="font-semibold tabular-nums text-foreground">
                            {view.card.stamps}/{view.program.stampsRequired}
                          </span>{" "}
                          selos · {view.complete ? "pronto para resgate" : view.reward.name}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="size-10 rounded-full"
                          aria-label={`Remover selo de ${customer.name}, ${view.program.name}`}
                          disabled={view.card.stamps === 0}
                          onClick={() => setRemoving(view)}
                        >
                          <Minus />
                        </Button>
                        {view.complete ? (
                          <Button className="h-10 flex-1 rounded-full bg-brand px-5 text-brand-foreground hover:bg-brand/85" onClick={() => setRedeeming(view)}>
                            <Gift /> Resgatar
                          </Button>
                        ) : (
                          <Button
                            className="h-10 flex-1 rounded-full px-5"
                            aria-label={`Adicionar selo a ${customer.name}, ${view.program.name}`}
                            onClick={() =>
                              attempt(() => run((d) => addStamp(d, view.card.id)), `Selo adicionado para ${customer.name}.`)
                            }
                          >
                            <Plus /> Selo
                          </Button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      )}

      <Dialog open={removing !== null} onOpenChange={(open) => !open && setRemoving(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remover um selo</DialogTitle>
            <DialogDescription>
              {removing && `${removing.customer.name} · ${removing.program.name}. `}A remoção fica
              registrada no histórico com o motivo.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={confirmRemoval} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="motivo">Motivo da remoção</Label>
              <Textarea id="motivo" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Ex.: selo lançado por engano" />
            </div>
            <DialogFooter>
              <Button type="submit" variant="destructive" className="h-11 rounded-full px-6">
                Remover selo
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={redeeming !== null} onOpenChange={(open) => !open && setRedeeming(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Resgatar recompensa?</AlertDialogTitle>
            <AlertDialogDescription>
              {redeeming &&
                `${redeeming.customer.name} recebe "${redeeming.reward.name}" e o cartão ${redeeming.program.name} volta a zero selos.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!redeeming) return;
                const cardId = redeeming.card.id;
                attempt(() => run((d) => redeemReward(d, cardId)), "Recompensa resgatada.");
                setRedeeming(null);
              }}
            >
              Confirmar resgate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
