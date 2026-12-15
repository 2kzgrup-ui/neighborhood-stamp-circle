import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { PageHeader, TextField } from "@/components/app/bits";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";
import { registerCustomer } from "@/lib/loyalty";
import { attempt, run, setSession } from "@/lib/store";

export const Route = createFileRoute("/cliente/cadastro")({
  head: () =>
    pageHead("Cadastro de cliente — Selly", "Crie seu cadastro para receber cartões fidelidade digitais."),
  component: Cadastro,
});

function Cadastro() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const ok = attempt(() => {
      const { customer } = run((data) => registerCustomer(data, { name, phone, email }));
      setSession({ customerId: customer.id });
    }, "Cadastro criado. Bem-vindo à Selly!");
    if (ok) void navigate({ to: "/cliente" });
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeader title="Cadastro" subtitle="Seu telefone identifica você nos comércios participantes." />
      <form onSubmit={submit} className="grid gap-4 rounded-2xl border bg-card p-5">
        <TextField id="nome" label="Nome completo" value={name} onChange={setName} required />
        <TextField id="telefone" label="Telefone com DDD" type="tel" value={phone} onChange={setPhone} placeholder="(11) 90000-0000" required />
        <TextField id="email" label="E-mail (opcional)" type="email" value={email} onChange={setEmail} />
        <Button type="submit" className="mt-2 h-12 rounded-full text-base">
          Criar cadastro
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Demonstração: ainda não há senha nem login. O cadastro fica salvo só neste navegador.
        </p>
      </form>
    </div>
  );
}
