import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { TextField } from "@/components/app/bits";
import { Logo } from "@/components/app/logo";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("Nova senha — Selly", "Defina uma nova senha para a sua conta Selly."),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password.length < 8) return void toast.error("A senha precisa ter pelo menos 8 caracteres.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      const weak = /pwned|weak|easy to guess/i.test(error.message);
      return void toast.error(
        weak
          ? "Esta senha é fraca ou apareceu em vazamentos. Escolha outra."
          : "O link expirou ou já foi usado. Peça um novo em Esqueci minha senha.",
      );
    }
    toast.success("Senha alterada.");
    void navigate({ to: "/" });
  }

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-sm">
        <Link to="/" className="mb-8 flex justify-center" aria-label="Selly, página inicial">
          <Logo />
        </Link>
        <form onSubmit={submit} className="grid gap-4 rounded-3xl border bg-card p-6">
          <h1 className="text-2xl font-semibold">Nova senha</h1>
          <TextField id="nova-senha" label="Nova senha" type="password" value={password} onChange={setPassword} required />
          <Button type="submit" disabled={busy} className="h-12 rounded-full text-base">
            Salvar senha
          </Button>
        </form>
      </div>
    </div>
  );
}
