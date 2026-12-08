import { pageHead } from "@/lib/seo";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout } from "@/components/SiteLayout";

export const Route = createFileRoute("/reset-password")({
  staticData: { sitemap: false },
  component: ResetPasswordPage,
  head: () => pageHead("/reset-password", "Redefinir senha — Relíquias do Carminho", "Redefinição de senha da conta administrativa do Relíquias do Carminho.", "website", true),
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => { if (data.session) setReady(true); });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return setMsg(error.message);
    setMsg("Senha atualizada. Redirecionando…");
    setTimeout(() => navigate({ to: "/admin" }), 1200);
  }

  return (
    <SiteLayout>
      <section className="mx-auto max-w-md px-5 py-20">
        <h1 className="font-display text-3xl text-coffee">Redefinir senha</h1>
        {!ready ? (
          <p className="mt-4 text-sm text-muted-foreground">
            Abra este link a partir do e-mail de recuperação. Se você chegou aqui direto,{" "}
            <Link to="/auth" className="underline">volte para o login</Link>.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-4 rounded-lg border border-border bg-parchment/40 p-6">
            <div>
              <label className="text-xs uppercase tracking-wider text-coffee">Nova senha</label>
              <input
                type="password"
                required
                minLength={8}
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
              {loading ? "Salvando…" : "Salvar nova senha"}
            </button>
          </form>
        )}
      </section>
    </SiteLayout>
  );
}