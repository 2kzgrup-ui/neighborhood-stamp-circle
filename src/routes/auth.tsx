import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { TextField } from "@/components/app/bits";
import { GoogleButton } from "@/components/app/google-button";
import { Logo } from "@/components/app/logo";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/" });
  },
  head: () => pageHead("Entrar — Selly", "Entre ou crie sua conta na Selly."),
  component: AuthPage,
});

type Mode = "entrar" | "criar" | "recuperar";

function explain(message: string) {
  if (/invalid login credentials/i.test(message)) return "E-mail ou senha incorretos.";
  if (/email not confirmed/i.test(message)) return "Confirme seu e-mail antes de entrar.";
  if (/already registered/i.test(message)) return "Já existe uma conta com este e-mail.";
  if (/pwned|weak|easy to guess/i.test(message)) {
    return "Esta senha é fraca ou apareceu em vazamentos. Escolha outra.";
  }
  if (/rate limit|too many/i.test(message)) return "Muitas tentativas. Aguarde um pouco e tente de novo.";
  return "Não foi possível concluir. Tente de novo.";
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("entrar");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      if (mode === "entrar") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return void toast.error(explain(error.message));
        void navigate({ to: "/" });
      } else if (mode === "criar") {
        if (name.trim().length < 2) return void toast.error("Informe seu nome.");
        if (password.length < 8) return void toast.error("A senha precisa ter pelo menos 8 caracteres.");
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin, data: { full_name: name.trim() } },
        });
        if (error) return void toast.error(explain(error.message));
        if (data.session) void navigate({ to: "/" });
        else setSent("Enviamos um link de confirmação. Abra o e-mail para ativar sua conta e depois entre.");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) return void toast.error(explain(error.message));
        setSent("Se houver uma conta com este e-mail, enviamos um link para criar uma nova senha.");
      }
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.redirected) return;
    setBusy(false);
    if (result.error) return void toast.error("Não foi possível entrar com o Google. Tente de novo.");
    void navigate({ to: "/" });
  }

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-8 flex justify-center" aria-label="Selly, página inicial">
          <Logo />
        </Link>
        {sent ? (
          <div className="rounded-3xl border bg-card p-6 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-brand text-brand-foreground">
              <MailCheck className="size-5" />
            </span>
            <h1 className="mt-4 text-2xl font-semibold">Confira seu e-mail</h1>
            <p className="mt-2 text-muted-foreground">{sent}</p>
            <Button
              variant="outline"
              className="mt-6 h-11 rounded-full px-6"
              onClick={() => {
                setSent(null);
                setMode("entrar");
              }}
            >
              Voltar para entrar
            </Button>
          </div>
        ) : (
          <div className="rounded-3xl border bg-card p-6">
            {mode === "recuperar" ? (
              <>
                <h1 className="text-2xl font-semibold">Recuperar senha</h1>
                <p className="mt-1 text-sm text-muted-foreground">Enviaremos um link para o seu e-mail.</p>
              </>
            ) : (
              <>
                <h1 className="text-2xl font-semibold">
                  {mode === "entrar" ? "Entrar na Selly" : "Criar conta"}
                </h1>
                <Tabs value={mode} onValueChange={(value) => setMode(value as Mode)} className="mt-4">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="entrar">Entrar</TabsTrigger>
                    <TabsTrigger value="criar">Criar conta</TabsTrigger>
                  </TabsList>
                </Tabs>
              </>
            )}
            <form onSubmit={submit} className="mt-5 grid gap-4">
              {mode === "criar" && (
                <TextField id="auth-nome" label="Nome" value={name} onChange={setName} required />
              )}
              <TextField id="auth-email" label="E-mail" type="email" value={email} onChange={setEmail} required />
              {mode !== "recuperar" && (
                <TextField id="auth-senha" label="Senha" type="password" value={password} onChange={setPassword} required />
              )}
              <Button type="submit" disabled={busy} className="h-12 rounded-full text-base">
                {mode === "entrar" ? "Entrar" : mode === "criar" ? "Criar conta" : "Enviar link"}
              </Button>
            </form>
            {mode === "recuperar" ? (
              <button type="button" className="mt-4 w-full text-sm font-medium underline" onClick={() => setMode("entrar")}>
                Voltar para entrar
              </button>
            ) : (
              <>
                {mode === "entrar" && (
                  <button type="button" className="mt-4 w-full text-sm font-medium underline" onClick={() => setMode("recuperar")}>
                    Esqueci minha senha
                  </button>
                )}
                <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="h-px flex-1 bg-border" /> ou <span className="h-px flex-1 bg-border" />
                </div>
                <GoogleButton onClick={() => void google()} disabled={busy} />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
