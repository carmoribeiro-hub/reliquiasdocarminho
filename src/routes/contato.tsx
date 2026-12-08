import { pageHead } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/SiteLayout";
import { Instagram, Mail, MessageCircle } from "lucide-react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/contato")({
  staticData: { sitemap: true },
  head: () => pageHead("/contato", "Contato — Relíquias do Carminho", "Fale conosco para comprar peças, avaliar coleções ou propor parcerias."),
  component: Contato,
});

function Contato() {
  const [sent, setSent] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    const fd = new FormData(e.currentTarget);
    const v = (k: string) => String(fd.get(k) ?? "").trim();
    setEnviando(true);
    const { error } = await supabase.from("mensagens_contato").insert({
      nome: v("nome"),
      email: v("email"),
      telefone: v("telefone") || null,
      mensagem: v("mensagem"),
    });
    setEnviando(false);
    if (error) {
      setErro("Não foi possível enviar sua mensagem. Tente novamente.");
      return;
    }
    setSent(true);
  }
  return (
    <SiteLayout>
      <header className="border-b border-border/60 bg-secondary/40 py-16">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Contato</p>
          <h1 className="mt-3 font-display text-5xl text-coffee md:text-6xl">Fale com o Carminho</h1>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[1fr_1.2fr] lg:px-8">
        <aside className="space-y-4">
          <a href="https://instagram.com/reliquiasdocarminho" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 hover:border-gold">
            <Instagram className="h-5 w-5 text-gold" />
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Instagram</p>
              <p className="text-sm text-coffee">@reliquiasdocarminho</p>
            </div>
          </a>
          <a href="mailto:contato@reliquiasdocarminho.com.br" className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 hover:border-gold">
            <Mail className="h-5 w-5 text-gold" />
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">E-mail</p>
              <p className="text-sm text-coffee">contato@reliquiasdocarminho.com.br</p>
            </div>
          </a>
          <a href="https://wa.me/5562991479604" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 hover:border-gold">
            <MessageCircle className="h-5 w-5 text-gold" />
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">WhatsApp</p>
              <p className="text-sm text-coffee">Atendimento personalizado</p>
            </div>
          </a>
        </aside>

        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-border bg-card p-6 shadow-sm"
        >
          {sent ? (
            <div className="py-10 text-center">
              <h2 className="font-display text-3xl text-coffee">Mensagem enviada</h2>
              <p className="mt-3 text-sm text-muted-foreground">Em breve retornaremos para você.</p>
            </div>
          ) : (
            <>
              <h2 className="font-display text-2xl text-coffee">Envie sua mensagem</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="block text-xs sm:col-span-2"><span className="text-muted-foreground">Nome</span>
                  <input required name="nome" maxLength={120} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" /></label>
                <label className="block text-xs"><span className="text-muted-foreground">E-mail</span>
                  <input required name="email" type="email" maxLength={255} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" /></label>
                <label className="block text-xs"><span className="text-muted-foreground">Telefone</span>
                  <input name="telefone" maxLength={40} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" /></label>
                <label className="block text-xs sm:col-span-2"><span className="text-muted-foreground">Mensagem</span>
                  <textarea required name="mensagem" maxLength={5000} rows={5} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" /></label>
              </div>
              {erro && <p className="mt-3 text-xs text-red-700" role="alert">{erro}</p>}
              <button disabled={enviando} className="mt-5 rounded-full bg-coffee px-6 py-3 text-sm text-parchment disabled:opacity-60">{enviando ? "Enviando…" : "Enviar"}</button>
            </>
          )}
        </form>
      </div>
    </SiteLayout>
  );
}