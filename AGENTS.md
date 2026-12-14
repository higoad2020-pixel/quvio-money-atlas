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

## Dashboard architecture

- Keep the yield calculator in `src/components/dashboard/yield-calculator.tsx` and use `vaultPreview` with confirmed tiers; scope its styles so the uploaded document never overrides dashboard globals.

- Keep the uploaded positions ledger in `src/components/dashboard/your-positions.tsx`, using shared tier helpers and session state from Investments, so presentation changes never override confirmed rates or create real returns.

- Render the supplied vault tiers in a dedicated dashboard module, with plans and projection helpers in src/data/demo.ts; use the selected tier for both estimates and paper positions so legacy duration formulas never affect vault figures.

- Keep the reference-inspired Investments presentation in its own dashboard module; calculate previews only from user-supplied plans in src/data/demo.ts, with profit compounding driven solely by the user's own reinvest setting, leaving actual provider performance unavailable so estimates never imply executed returns.

- Share Deposit and Withdraw payment cards in `src/components/dashboard/payment-methods.tsx`, because both pages must retain identical options, uploaded logos, and selection styling.
- Keep the existing TanStack file router and demo-only financial logic; Lovable Cloud handles real accounts and administration records, while financial workflows remain demos because sign-in must not imply real financial services.
- Keep all illustrative financial fixtures in src/data/demo.ts, because demo values must never be confused with production records.
- Share dashboard layout and presentation in src/components/dashboard; use individual route files for each page, because all navigation must be directly addressable.
- Store filters and tab state in validated URL search parameters, because shared and refreshed links must preserve views.
- Financial forms only validate or preview inputs; never fabricate provider addresses, products, quotes, or successful transfers.
- Use semantic tokens in src/styles.css for the shared mint-and-charcoal theme and the mint-overview grid for the chart-led overview, so every existing page shares one visual language without changing financial logic.
- Apply global content scaling on body in src/styles.css, including portaled dialogs, and compensate viewport-based minimum heights so scaling does not add empty scroll space.
- Scale scoped text with the `--text-scale` custom property in src/styles.css (1 by default, raised on a specific scope) instead of adding another zoom layer, so embedded iframe documents keep their own sizing.
- Keep the uploaded AI convergence presentation in its own dashboard component with scoped styles and panel-local horizontal scrolling, so its standalone page rules cannot alter the surrounding dashboard.
- Keep the supplied Scanner HTML in a script-and-download-only sandboxed iframe with precompiled local styles and validated URL view messages, so its document globals and exchange polling stay isolated from the dashboard.
- Share the Scanner iframe host between overview and Scanner routes, with separate uploaded documents and route-specific URL state, so revising one presentation does not change the other.
- Size both Scanner presentations to their document content via source-checked resize messages and remove document viewport minimums, so each page scrolls naturally without nested vertical scrolling.
- Size L2 book dialogs to their full content and include their height in source-checked iframe resize messages, so only the surrounding page scrolls; keep webhook dialogs within the host viewport.
- Display Scanner dialogs above visible page content with a translucent backdrop and the chosen opaque panel color, so opening a popup never hides or replaces the surrounding dashboard.

- Apply narrow-screen Scanner overrides inside both isolated documents, with scale-adjusted breakpoints and a host-requested height measurement, so cards, controls and full-content dialogs fit phone widths without changing market calculations.
- Keep the uploaded Overview terminal in its own script-only sandbox with local styles and source-checked content sizing, so its polling and globals cannot affect either Scanner; label calculated results as paper estimates.
- Measure embedded terminal and Scanner hosts' visible widths explicitly and request content sizing after host and viewport resizes, because percentage iframe sizing under zoom varies between mobile browsers.

- Keep the uploaded public homepage in a script-only sandbox with precompiled local styles and source-checked navigation messages; credentials stay in native account forms.
- Serve the public homepage at / and the preserved demo Overview at /overview, because marketing and dashboard must retain separate layouts.
- Use one root auth-state subscriber and owner-only profiles for usernames; treat sign-up as signed in only when Cloud returns a session, respecting the chosen confirmation setting.
- Keep the isolated homepage in native viewport coordinates rather than body zoom, because scaled iframe controls misalign their click targets.

## Administration architecture
- Isolate admin presentation and its client-only role gate from investor routes, preserving existing workflows.
- Read live admin data through bearer-authenticated server functions and role-checked RPCs, never investor fixtures.
- Keep roles in protected user_roles and bootstrap manually, preventing self-promotion.
- Keep admin Query options in src/lib/admin.queries.ts and filters in URL state, preserving loader caching and refreshed views.
- Keep the four functional admin modules on role-checked live records and atomic ledger functions; investor fixtures never create them, and customer support uses persistent owner-only conversations.
- Keep shared dialog panels opaque without fade animations, so page text never shows through account, financial or support dialogs; animate only the backdrop.
- Keep admin summary-card values sized to their own card (container-query sizing plus overflow-wrap on .admin-stat), so a long value such as "Unavailable" never clips at any screen width.
