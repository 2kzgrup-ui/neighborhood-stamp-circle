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

- All saved data goes through `src/lib/store.ts` (browser storage today). Screens never touch storage directly, so moving to Lovable Cloud replaces one module.
- Business rules (stamps, redemption, card issuing, registration) are pure functions in `src/lib/loyalty.ts` that throw `LoyaltyError` with a user-facing Portuguese message; screens call them via `run()` + `attempt()`. Each rule has a test in `src/test/loyalty.test.ts`.
- Wallet, QR Code and NFC integrations plug in through the interfaces and `providers` registry in `src/lib/integrations.ts`; UI reads `isIntegrationAvailable()` and must show unregistered ones as planned, never as working.
- Plans, statuses, card themes and labels live in `src/lib/catalog.ts`; card theme colors are CSS in `src/styles.css` under `.loyalty-card[data-theme]`.
- Route files export only `Route`; shared components live in `src/components/app/`. UI copy is Brazilian Portuguese.
- The "current" customer and establishment are a demo session picker (no sign-in yet); real auth must replace `session` in the store.
