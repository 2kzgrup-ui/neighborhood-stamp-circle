import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, LayoutDashboard, Store, Wallet } from "lucide-react";
import { IntegrationsPanel } from "@/components/app/bits";
import { Logo } from "@/components/app/logo";
import { LoyaltyCard } from "@/components/app/loyalty-card";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Selly — cartão fidelidade digital para o comércio local",
      "Clientes juntam selos no celular, comércios criam seus cartões fidelidade e recompensam quem volta.",
    ),
  component: Home,
});

const areas = [
  {
    to: "/cliente",
    icon: Wallet,
    title: "Sou cliente",
    text: "Sua carteira com todos os cartões, selos acumulados e recompensas prontas para resgatar.",
  },
  {
    to: "/comerciante",
    icon: Store,
    title: "Tenho um comércio",
    text: "Crie cartões personalizados, cadastre clientes no balcão e controle selos e recompensas.",
  },
  {
    to: "/admin",
    icon: LayoutDashboard,
    title: "Administração",
    text: "Estabelecimentos, clientes, assinaturas e os indicadores gerais da plataforma.",
  },
] as const;

const steps = [
  ["1", "O comércio cria o cartão", "Define quantos selos são necessários e qual é a recompensa."],
  ["2", "O cliente ganha selos", "A cada compra, o comerciante adiciona um selo ao cartão do cliente."],
  ["3", "A recompensa é resgatada", "Cartão completo vira recompensa, e a contagem recomeça."],
] as const;

function Home() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <Button asChild variant="outline" className="rounded-full">
          <Link to="/comerciante">Área do comerciante</Link>
        </Button>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-8 md:grid-cols-2 md:pb-24 md:pt-16">
          <div>
            <p className="inline-flex rounded-full bg-brand px-3 py-1 text-xs font-semibold text-brand-foreground">
              Fidelidade digital
            </p>
            <h1 className="mt-5 text-[2.6rem] font-semibold leading-[1.02] sm:text-6xl">
              O cartão fidelidade do seu bairro, agora no celular.
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">
              A Selly conecta consumidores e comércios locais: selos a cada compra, recompensas
              para quem volta.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="h-12 rounded-full px-7 text-base">
                <Link to="/cliente">
                  Abrir minha carteira <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-12 rounded-full px-7 text-base">
                <Link to="/comerciante">Tenho um comércio</Link>
              </Button>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-sm pb-10 pr-6">
            <LoyaltyCard
              establishmentName="Barbearia Dom Pedro"
              programName="Cliente Fiel"
              rewardName="Corte grátis"
              theme="lima"
              stamps={8}
              stampsRequired={10}
              className="translate-x-6 -rotate-3"
            />
            <LoyaltyCard
              establishmentName="Café Aurora"
              programName="Clube do Café"
              rewardName="Café espresso grátis"
              theme="tinta"
              stamps={7}
              stampsRequired={10}
              className="-mt-24 translate-y-10 rotate-2"
            />
          </div>
        </section>

        <section className="border-y bg-card">
          <div className="mx-auto grid max-w-6xl gap-4 px-5 py-14 md:grid-cols-3">
            {areas.map((area) => (
              <Link
                key={area.to}
                to={area.to}
                className="group flex flex-col rounded-3xl border bg-background p-6 transition-colors hover:border-foreground"
              >
                <span className="grid size-11 place-items-center rounded-xl bg-primary text-brand">
                  <area.icon className="size-5" />
                </span>
                <h2 className="mt-5 text-2xl font-semibold">{area.title}</h2>
                <p className="mt-2 flex-1 text-muted-foreground">{area.text}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium">
                  Entrar
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-semibold">Como funciona</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {steps.map(([n, title, text]) => (
              <li key={n}>
                <span className="font-display text-5xl font-semibold text-muted-foreground/40">{n}</span>
                <h3 className="mt-2 text-xl font-semibold">{title}</h3>
                <p className="mt-1 text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-20">
          <h2 className="text-3xl font-semibold">No nosso roteiro</h2>
          <p className="mb-6 mt-2 max-w-xl text-muted-foreground">
            A plataforma já está preparada para receber estas integrações. Elas ainda não estão
            disponíveis.
          </p>
          <IntegrationsPanel />
        </section>
      </main>

      <footer className="border-t px-5 py-8 text-center text-sm text-muted-foreground">
        Selly · versão de demonstração: os dados ficam salvos só neste navegador.
      </footer>
    </div>
  );
}
