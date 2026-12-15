import { createFileRoute, Link, Outlet, redirect, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { api, appDataOptions } from "@/lib/store";

// Everything under this folder needs a signed-in user. The session lives in the browser,
// so this subtree renders on the client only.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(appDataOptions),
  pendingComponent: () => (
    <div className="grid min-h-screen place-items-center text-sm text-muted-foreground">Carregando…</div>
  ),
  errorComponent: LoadError,
  notFoundComponent: () => (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <h1 className="text-2xl font-semibold">Página não encontrada</h1>
        <Link to="/" className="mt-4 inline-block font-medium underline">
          Voltar ao início
        </Link>
      </div>
    </div>
  ),
  component: SignedIn,
});

function LoadError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <h1 className="text-2xl font-semibold">Não foi possível carregar seus dados</h1>
        <p className="mt-2 text-muted-foreground">Confira sua conexão e tente de novo.</p>
        <Link to="/" className="mt-4 inline-block font-medium underline">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}

function SignedIn() {
  useEffect(() => {
    // Keeps the account's device list current; failing here must not block the app.
    api.registerThisDevice().catch((error: unknown) => console.error(error));
  }, []);
  return <Outlet />;
}
