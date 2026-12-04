import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Pedido = Database["public"]["Tables"]["pedidos"]["Row"];
const STATUS = ["novo", "em contato", "vendido", "cancelado"] as const;

export function AdminPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);

  async function refresh() {
    const { data } = await supabase.from("pedidos").select("*").order("created_at", { ascending: false });
    setPedidos(data ?? []);
  }
  useEffect(() => {
    refresh();
  }, []);

  async function mudarStatus(id: string, status: string) {
    const { error } = await supabase.from("pedidos").update({ status }).eq("id", id);
    if (error) return alert(error.message);
    await refresh();
  }

  return (
    <div className="mt-10 rounded-lg border border-border bg-parchment/40 p-5">
      <h2 className="font-display text-xl text-coffee">Pedidos ({pedidos.length})</h2>
      <p className="mt-1 text-xs text-muted-foreground">Do mais recente ao mais antigo.</p>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="py-2">Data</th>
              <th className="py-2">Peça</th>
              <th className="py-2">Comprador</th>
              <th className="py-2">Contato</th>
              <th className="py-2">Local</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.length === 0 && (
              <tr><td colSpan={6} className="py-4 text-xs text-muted-foreground">Nenhum pedido recebido ainda.</td></tr>
            )}
            {pedidos.map((p) => (
              <tr key={p.id} className="border-b border-border/60 align-top">
                <td className="py-2 pr-3 text-xs text-muted-foreground">{new Date(p.created_at).toLocaleString("pt-BR")}</td>
                <td className="py-2 pr-3"><strong className="text-coffee">{p.produto_titulo}</strong></td>
                <td className="py-2 pr-3">{p.nome}</td>
                <td className="py-2 pr-3 text-xs">
                  {p.email && <div>{p.email}</div>}
                  {p.telefone && <div>{p.telefone}</div>}
                  {p.instagram && <div>{p.instagram}</div>}
                </td>
                <td className="py-2 pr-3 text-xs">
                  {[p.cidade, p.estado].filter(Boolean).join(" / ")}
                  {p.cep && <div>CEP {p.cep}</div>}
                </td>
                <td className="py-2">
                  <select value={p.status} onChange={(e) => mudarStatus(p.id, e.target.value)} className="rounded-md border border-border bg-background px-2 py-1 text-xs">
                    {STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
