<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Career and recognition content lives in the `positions` and `achievements` tables; the public page reads them through a server function, never from hard-coded arrays. Why: the owner edits them from /admin.
- All other page copy is a set of named sections: zod schemas and the original copy live in `src/lib/site-content.ts`, saved overrides in `site_sections` (one jsonb row per section), merged by `resolveSiteContent`. New editable copy goes in a section there plus its form definition in `src/components/admin/site-sections.ts`. Why: a missing or invalid saved section must fall back to the original copy instead of breaking the page.
- Uploaded résumés sit in the private `resume` bucket and are served by `/api/public/resume/$name`. Why: public buckets are blocked in this workspace.
- /admin is gated by a shared passcode (`ADMIN_PASSCODE`, min 12 chars) held in an encrypted session cookie; every admin server function re-checks the session and writes with the service-role client. Why: there are no user accounts, so the database cannot tell the owner from a visitor.
