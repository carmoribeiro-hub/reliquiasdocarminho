import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Signs only files referenced by published records, so visitors can't read arbitrary bucket files.
export const assinarImagens = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({ paths: z.array(z.string().min(1).max(500)).max(200) }).parse(d))
  .handler(async ({ data }) => {
    const paths = Array.from(new Set(data.paths));
    if (paths.length === 0) return {} as Record<string, string>;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [p1, p2, c1, c2, cat] = await Promise.all([
      supabaseAdmin.from("produtos").select("imagens").overlaps("imagens", paths),
      supabaseAdmin.from("produtos").select("imagens_antes").overlaps("imagens_antes", paths),
      supabaseAdmin.from("curiosidades").select("imagens").eq("ativo", true).overlaps("imagens", paths),
      supabaseAdmin.from("curiosidades").select("imagem_url").eq("ativo", true).in("imagem_url", paths),
      supabaseAdmin.from("categorias").select("imagem_url").in("imagem_url", paths),
    ]);
    const allowed = new Set<string>();
    (p1.data ?? []).forEach((r) => r.imagens?.forEach((x) => allowed.add(x)));
    (p2.data ?? []).forEach((r) => r.imagens_antes?.forEach((x) => allowed.add(x)));
    (c1.data ?? []).forEach((r) => r.imagens?.forEach((x) => allowed.add(x)));
    (c2.data ?? []).forEach((r) => r.imagem_url && allowed.add(r.imagem_url));
    (cat.data ?? []).forEach((r) => r.imagem_url && allowed.add(r.imagem_url));
    const ok = paths.filter((x) => allowed.has(x));
    const map: Record<string, string> = {};
    if (ok.length === 0) return map;
    const { data: signed } = await supabaseAdmin.storage.from("produtos").createSignedUrls(ok, 60 * 60 * 24);
    (signed ?? []).forEach((s) => {
      if (s.path && s.signedUrl) map[s.path] = s.signedUrl;
    });
    return map;
  });
