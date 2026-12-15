import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/app/bits";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { formatDate } from "@/lib/catalog";
import { pageHead } from "@/lib/head";
import { onlyDigits, setCustomerActive } from "@/lib/loyalty";
import { run, useAppData } from "@/lib/store";

export const Route = createFileRoute("/admin/clientes")({
  head: () => pageHead("Clientes — Selly", "Gerencie os clientes cadastrados na plataforma."),
  component: Clientes,
});

function Clientes() {
  const data = useAppData();
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const digits = onlyDigits(term);
  const list = data.customers.filter(
    (c) =>
      !term ||
      c.name.toLowerCase().includes(term) ||
      c.email.toLowerCase().includes(term) ||
      (digits.length > 0 && onlyDigits(c.phone).includes(digits)),
  );
  return (
    <>
      <PageHeader title="Clientes" subtitle={`${data.customers.length} cadastrados`} />
      <div className="relative mb-5">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nome, telefone ou e-mail" aria-label="Buscar cliente" className="h-12 rounded-full pl-10" />
      </div>
      <ul className="divide-y rounded-2xl border bg-card">
        {list.map((c) => {
          const cards = data.cards.filter((card) => card.customerId === c.id);
          const stamps = cards.reduce((sum, card) => sum + card.stamps, 0);
          return (
            <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate font-medium">{c.name}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {c.phone}
                  {c.email && ` · ${c.email}`}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {cards.length} cartões · {stamps} selos em aberto · desde {formatDate(c.createdAt)}
                </p>
              </div>
              <label className="flex shrink-0 items-center gap-2 text-sm">
                {c.active ? "Ativo" : "Bloqueado"}
                <Switch
                  checked={c.active}
                  onCheckedChange={(active) => run((d) => setCustomerActive(d, c.id, active))}
                  aria-label={`${c.name} ativo`}
                />
              </label>
            </li>
          );
        })}
        {list.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">Nenhum cliente encontrado.</li>}
      </ul>
    </>
  );
}
