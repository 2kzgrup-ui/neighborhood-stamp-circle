import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { formatDate, planOf } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { registerEstablishment, setEstablishmentActive } from "@/lib/loyalty";
import { attempt, run, useAppData } from "@/lib/store";

export const Route = createFileRoute("/admin/estabelecimentos")({
  head: () =>
    pageHead("Estabelecimentos — Selly", "Gerencie os estabelecimentos cadastrados na plataforma."),
  component: Estabelecimentos,
});

function Estabelecimentos() {
  const data = useAppData();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const term = query.trim().toLowerCase();
  const list = data.establishments.filter(
    (e) => !term || `${e.name} ${e.category} ${e.ownerName}`.toLowerCase().includes(term),
  );
  return (
    <>
      <PageHeader
        title="Estabelecimentos"
        subtitle={`${data.establishments.length} cadastrados`}
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="h-11 rounded-full px-6">
                <Plus /> Novo estabelecimento
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[92vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Novo estabelecimento</DialogTitle>
                <DialogDescription>Começa no plano Grátis, em período de teste.</DialogDescription>
              </DialogHeader>
              <EstablishmentForm
                idPrefix="admin"
                submitLabel="Cadastrar"
                onSubmit={(input) => {
                  if (attempt(() => run((d) => registerEstablishment(d, input)), "Estabelecimento cadastrado.")) {
                    setOpen(false);
                  }
                }}
              />
            </DialogContent>
          </Dialog>
        }
      />
      <div className="relative mb-5">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar estabelecimento" aria-label="Buscar estabelecimento" className="h-12 rounded-full pl-10" />
      </div>
      <ul className="divide-y rounded-2xl border bg-card">
        {list.map((e) => {
          const cards = data.cards.filter((c) => c.establishmentId === e.id);
          const customers = new Set(cards.map((c) => c.customerId)).size;
          return (
            <li key={e.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate font-medium">{e.name}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {e.category} · {e.ownerName} · Plano {planOf(e.plan).name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {customers} clientes · {cards.length} cartões · desde {formatDate(e.createdAt)}
                </p>
              </div>
              <label className="flex shrink-0 items-center gap-2 text-sm">
                {e.active ? "Ativo" : "Suspenso"}
                <Switch
                  checked={e.active}
                  onCheckedChange={(active) => run((d) => setEstablishmentActive(d, e.id, active))}
                  aria-label={`${e.name} ativo`}
                />
              </label>
            </li>
          );
        })}
        {list.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">Nenhum estabelecimento encontrado.</li>}
      </ul>
    </>
  );
}
