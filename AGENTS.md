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

## AquaWise rules
- All biological guideline values live only in src/lib/speciesData.ts (entry = optimal, tolerance, source, confidence); why: single auditable data source.
- A `null` density entry means no verified data: UI shows the extension-officer message, never an estimate; why: user requirement.
- Formulas live in src/lib/calc.ts and are covered by src/test/calc.test.ts; why: keep math testable and separate from UI.
- Form passes inputs to /results via URL search params; no backend or auth; why: user asked for a simple frontend-only app.
- Saved farm cycles are stored in browser localStorage via src/lib/cycles.ts (grouped by free-text folder); why: app stays backend-free.
- `/` is the dashboard (summary of saved cycles); the input form lives at /calculator; why: user asked for a dashboard as the home screen.
- Daily feed is computed only from the farmer's own fish count and average weight (dailyFeedKg), never from an assumed target weight; why: user removed the assumed-biomass figure.
