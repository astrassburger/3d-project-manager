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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture rules
- Multi-tenant: every private table carries `organization_id` and RLS uses `is_org_member` / `has_org_role` security-definer helpers; membership changes only via security-definer RPCs (prevents self role escalation).
- Data access lives in `src/services/*`; routes/components never call the database client directly (keeps UI separate from data/business rules).
- Signed-in app pages live under `src/routes/_authenticated/_workspace/` whose `beforeLoad` resolves the active organization; read it with `useWorkspace()`.
- Module list/nav is defined once in `src/config/navigation.ts`.
- Regional formatting (BRL, DD/MM/AAAA, 24h, America/Sao_Paulo, g/kg) goes through `src/lib/format.ts`.
- Org logos are in the private `org-logos` bucket at `{orgId}/...`, shown via signed URLs (public buckets are blocked in this workspace).

- Inventory writes use transactional RPCs that lock spools; UI never writes balances, and corrections append inverse movements to preserve traceability.
- Printer costs are append-only versions; operational hours equal immutable initial hours plus signed logs, serialized per printer to prevent concurrent negative totals.
- Stage-two screens use organization-keyed Query reads through services, URL filters, shared record forms, and private item-images signed URLs to preserve existing workspace boundaries.
