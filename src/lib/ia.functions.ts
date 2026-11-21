import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";

type Input = {
  tipo: "descricao" | "curiosidade";
  titulo: string;
  categoria?: string;
  ano?: string;
  fabricante?: string;
  estado?: string;
  raridade?: string;
  notas?: string;
};

export const gerarTextoIA = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: Input) => {
    if (!d?.titulo?.trim()) throw new Error("Preencha o título da peça primeiro.");
    return d;
  })
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Apenas administradores podem usar a IA.");
    const ficha = [
      `Título: ${data.titulo}`,
      data.categoria && `Categoria: ${data.categoria}`,
      data.ano && `Ano/época: ${data.ano}`,
      data.fabricante && `Fabricante: ${data.fabricante}`,
      data.estado && `Estado de conservação: ${data.estado}`,
      data.raridade && `Raridade: ${data.raridade}`,
      data.notas && `Anotações do vendedor: ${data.notas}`,
    ].filter(Boolean).join("\n");
    const pedido = data.tipo === "descricao"
      ? "Escreva uma descrição de anúncio/acervo (2 a 3 parágrafos curtos, até 120 palavras) para esta peça, em português do Brasil, tom nostálgico, afetivo e autêntico de antiquário. Destaque estado, época e por que vale colecionar. Não invente dados técnicos que não foram informados. Sem títulos, sem emojis, sem markdown."
      : "Escreva uma curiosidade histórica curta (até 60 palavras) relacionada a este tipo de peça, sua época ou fabricante, em português do Brasil. Use apenas fatos amplamente conhecidos; se não houver certeza, fale do contexto geral da época. Sem markdown, sem emojis.";
    try {
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions: "Você é redator do antiquário digital Relíquias do Carminho.",
        input: `${pedido}\n\n${ficha}`,
      });
      let texto = "";
      for (const item of (res as { output?: Array<{ type: string; content?: Array<{ type: string; text?: string }> }> }).output ?? []) {
        if (item.type === "message") for (const c of item.content ?? []) if (c.type === "output_text" && c.text) texto += c.text;
      }
      if (!texto.trim()) throw new Error("A IA não retornou texto. Tente de novo.");
      return { texto: texto.trim() };
    } catch (e) {
      if (e instanceof GatewayError) {
        if (e.httpStatus === 402) throw new Error("Créditos de IA esgotados. Adicione créditos no workspace.");
        if (e.httpStatus === 429) throw new Error("Muitas solicitações. Aguarde um pouco e tente de novo.");
        throw new Error("Falha ao gerar texto com IA. Tente novamente.");
      }
      throw e;
    }
  });
