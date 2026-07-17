import { createFileRoute } from "@tanstack/react-router";

const TARGET_EMAIL = "carmocorretor@hotmail.com";

export const Route = createFileRoute("/api/public/bootstrap-admin")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        let body: { password?: string; token?: string } = {};
        try { body = await request.json(); } catch {}
        const expected = process.env.BOOTSTRAP_TOKEN;
        if (!expected || body.token !== expected) {
          return new Response("Forbidden", { status: 403 });
        }
        if (!body.password || body.password.length < 8) {
          return new Response("Password too short", { status: 400 });
        }

        // Find existing user
        const { data: list, error: listErr } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
        if (listErr) return new Response(listErr.message, { status: 500 });
        const existing = list.users.find((u) => u.email?.toLowerCase() === TARGET_EMAIL);

        let userId: string;
        if (existing) {
          const { data, error } = await supabaseAdmin.auth.admin.updateUserById(existing.id, {
            password: body.password,
            email_confirm: true,
          });
          if (error) return new Response(error.message, { status: 500 });
          userId = data.user!.id;
        } else {
          const { data, error } = await supabaseAdmin.auth.admin.createUser({
            email: TARGET_EMAIL,
            password: body.password,
            email_confirm: true,
          });
          if (error) return new Response(error.message, { status: 500 });
          userId = data.user!.id;
        }

        // Grant admin role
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