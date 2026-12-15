import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { PageHeader, TextField } from "@/components/app/bits";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { currentCustomer } from "@/lib/selectors";
import { api, attempt, useAppData } from "@/lib/store";

export const Route = createFileRoute("/_authenticated/cliente/cadastro")({
  head: () =>
    pageHead("Cadastro de cliente — Selly", "Complete seu cadastro para receber cartões fidelidade digitais."),
  component: Cadastro,
});

function ClaimCard() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (await attempt(() => api.claimCard(code), "Cartão vinculado à sua conta.")) {
      void navigate({ to: "/cliente" });
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-4 rounded-2xl border bg-card p-5">
      <div>
        <h2 className="text-lg font-semibold">Recebeu um cartão no balcão?</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Peça o código do cartão no estabelecimento e informe aqui para trazê-lo para a sua conta.
        </p>
      </div>
      <TextField id="codigo" label="Código do cartão" value={code} onChange={setCode} placeholder="SL-XXXX-XXXX-XXXX" required />
      <Button type="submit" variant="outline" className="h-11 rounded-full">
        Vincular cartão
      </Button>
    </form>
  );
}

function Cadastro() {
  const navigate = useNavigate();
  const data = useAppData();
  const customer = currentCustomer(data);
  const [name, setName] = useState(data.user.name);
  const [phone, setPhone] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (await attempt(() => api.ensureCustomer(name, phone), "Cadastro concluído. Bem-vindo à Selly!")) {
      void navigate({ to: "/cliente" });
    }
  }

  return (
    <div className="mx-auto grid max-w-md gap-6">
      {customer ? (
        <>
          <PageHeader title="Cadastro" subtitle="Seu telefone identifica você nos comércios participantes." />
          <dl className="-mt-6 grid gap-4 rounded-2xl border bg-card p-5">
            <div>
              <dt className="text-sm text-muted-foreground">Nome</dt>
              <dd className="font-medium">{customer.name}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Telefone</dt>
              <dd className="font-medium">{customer.phone || "—"}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">E-mail</dt>
              <dd className="font-medium">{data.user.email}</dd>
            </div>
          </dl>
        </>
      ) : (
        <>
          <PageHeader title="Complete seu cadastro" subtitle="Seu telefone identifica você nos comércios participantes." />
          <form onSubmit={(event) => void submit(event)} className="-mt-6 grid gap-4 rounded-2xl border bg-card p-5">
            <TextField id="nome" label="Nome completo" value={name} onChange={setName} required />
            <TextField id="telefone" label="Telefone com DDD" type="tel" value={phone} onChange={setPhone} placeholder="(11) 90000-0000" required />
            <Button type="submit" className="mt-2 h-12 rounded-full text-base">
              Concluir cadastro
            </Button>
          </form>
        </>
      )}
      <ClaimCard />
    </div>
  );
}
