import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
  head: () => ({
    meta: [
      { title: "Entrar — Relíquias do Carminho" },
      { name: "description", content: "Acesso exclusivo do administrador ao acervo Relíquias do Carminho." },
      { property: "og:title", content: "Entrar — Relíquias do Carminho" },
      { property: "og:description", content: "Acesso exclusivo do administrador ao acervo Relíquias do Carminho." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      const { data: isAdmin } = await supabase.rpc("has_role", {
        _user_id: data.user.id,
        _role: "admin",
      });
      if (isAdmin) navigate({ to: "/admin" });
    })();
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (!data.user) throw new Error("Não foi possível validar o acesso.");

      const { data: isAdmin, error: roleError } = await supabase.rpc("has_role", {
        _user_id: data.user.id,
        _role: "admin",
      });
      if (roleError || !isAdmin) {
        await supabase.auth.signOut();
        throw new Error(
          roleError
            ? "Não foi possível validar seu acesso. Tente novamente."
            : "Acesso permitido somente à conta do administrador.",
        );
      }
      navigate({ to: "/admin" });
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Erro ao autenticar.");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgot() {
    if (!email) {
      setMsg("Informe seu e-mail acima para receber o link.");
      return;
    }
    setLoading(true);
    setMsg(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/reset-password",
    });
    setLoading(false);
    setMsg(error ? error.message : "Enviamos um link de redefinição para seu e-mail.");
  }

  return (
    <SiteLayout>
      <section className="mx-auto max-w-md px-5 py-20">
        <h1 className="font-display text-3xl text-coffee">Área restrita</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Acesso exclusivo do administrador do acervo. Entre com sua conta.
        </p>

        <form onSubmit={submit} className="mt-8 space-y-4 rounded-lg border border-border bg-parchment/40 p-6">
          <div>
            <label className="text-xs uppercase tracking-wider text-coffee">E-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-coffee">Senha</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
          </div>
          {msg && <p className="text-sm text-coffee/80">{msg}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-coffee py-2 text-sm font-medium text-parchment disabled:opacity-60"
          >
            {loading ? "Aguarde…" : "Entrar"}
          </button>
          <button
            type="button"
            onClick={handleForgot}
            className="w-full text-xs text-muted-foreground underline"
          >
            Esqueci minha senha
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          <Link to="/" className="hover:text-coffee">← Voltar ao site</Link>
        </p>
      </section>
    </SiteLayout>
  );
}
