import { createFileRoute } from "@tanstack/react-router";

import { supabaseAdmin } from "@/integrations/supabase/client.server";

// Serves a résumé the owner uploaded from the dashboard. Résumés are meant to be public;
// the name check keeps this to files that upload created.
export const Route = createFileRoute("/api/public/resume/$name")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!/^resume-\d{1,16}\.pdf$/.test(params.name)) {
          return new Response("Not found", { status: 404 });
        }
        const { data, error } = await supabaseAdmin.storage.from("resume").download(params.name);
        if (error || !data) return new Response("Not found", { status: 404 });
        return new Response(data.stream(), {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": 'inline; filename="resume.pdf"',
            "Cache-Control": "public, max-age=3600",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
