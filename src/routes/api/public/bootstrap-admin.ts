import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/bootstrap-admin")({
  server: {
    handlers: {
      POST: async () => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const email = process.env.ADMIN_INITIAL_EMAIL?.toLowerCase();
        const password = process.env.ADMIN_INITIAL_PASSWORD;
        if (!email || !password) {
          return new Response("Bootstrap secrets not configured", { status: 500 });
        }

        const { data: list, error: listErr } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
        if (listErr) return new Response(listErr.message, { status: 500 });
        const existing = list.users.find((u) => u.email?.toLowerCase() === email);

        let userId: string;
        if (existing) {
          const { data, error } = await supabaseAdmin.auth.admin.updateUserById(existing.id, {
            password,
            email_confirm: true,
          });
          if (error) return new Response(error.message, { status: 500 });
          userId = data.user!.id;
        } else {
          const { data, error } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
          });
          if (error) return new Response(error.message, { status: 500 });
          userId = data.user!.id;
        }

        const { error: roleErr } = await supabaseAdmin
          .from("user_roles")
          .upsert({ user_id: userId, role: "admin" }, { onConflict: "user_id,role" });
        if (roleErr) return new Response(roleErr.message, { status: 500 });

        return new Response(JSON.stringify({ ok: true, userId }), {
          headers: { "content-type": "application/json" },
        });
      },
    },
  },
});