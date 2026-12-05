import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Msg = Database["public"]["Tables"]["mensagens_contato"]["Row"];

export function AdminMensagens() {
  const [itens, setItens] = useState<Msg[]>([]);
  async function refresh() {
    const { data } = await supabase.from("mensagens_contato").select("*").order("created_at", { ascending: false });
    setItens(data ?? []);
  }
  useEffect(() => {
    refresh();
  }, []);
  async function apagar(id: string) {
    if (!confirm("Apagar esta mensagem?")) return;
    const { error } = await supabase.from("mensagens_contato").delete().eq("id", id);
    if (error) return alert(error.message);
    await refresh();
  }
  return (
    <div className="mt-10 rounded-lg border border-border bg-parchment/40 p-5">
      <h2 className="font-display text-xl text-coffee">Mensagens de contato ({itens.length})</h2>
      <div className="mt-4 space-y-3">
        {itens.length === 0 && <p className="text-xs text-muted-foreground">Nenhuma mensagem recebida ainda.</p>}
        {itens.map((m) => (
          <div key={m.id} className="rounded-md border border-border bg-background p-3 text-sm">
            <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
              <span><strong className="text-coffee">{m.nome}</strong> · {m.email}{m.telefone ? ` · ${m.telefone}` : ""}</span>
              <span>{new Date(m.created_at).toLocaleString("pt-BR")} <button onClick={() => apagar(m.id)} className="ml-2 text-red-700 underline">apagar</button></span>
            </div>
            <p className="mt-2 whitespace-pre-wrap">{m.mensagem}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
