# Tombala implementation plan

Reuse the private room transport with separate game handlers. Keep money, tickets, draws and awards on the server. Use ten rounds of 90-ball full-house play with automatic line marking, simultaneous winners and enough play money for every round. Add a bilingual home tile, invite flow and responsive game table. Verify ticket shape, stale actions, payouts and match end with Vitest, then exercise two browser players with Playwright and run project quality checks.

## Footer layout

Use the shared column layout to fill unused height. Check the footer against the viewport and main content at wide and narrow widths with both tall and short windows.

## Karamelira copy

Name the virtual currency in both languages, including prices, balances, prizes and standings. Verify a bilingual match on the local preview and keep all server rules unchanged.
