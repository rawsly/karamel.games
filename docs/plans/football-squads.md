# Football squads: API-Football integration

The user selected API-Football and asked to fetch squads before adding visible
board names and drawing arrows. Work on `codex/football-squads`, preserving the
existing local tactics board and homepage work.

## Scope

- Server-only API key from `API_FOOTBALL_KEY`. Local dev/preview reads the ignored
  `.env.local`; production uses the existing Node service behind Caddy.
- Explicit team search (at least three characters), then retrieve the selected
  team's registered squad through `/teams?search=...` and `/players/squads?team=...`.
- Independent Home/Away squad selection. Assign roster members to numbered board
  slots, preserving coordinates and formations. Prevent duplicate assignment
  within a team. Keep manual names available.
- Show provider, retrieval time, cached age, empty/error states, and retry controls.
  Retrieved registered squads are not confirmed matchday starting lineups.
- One-hour squad and one-day search cache; deduplicate concurrent calls, bound
  cache/request/response sizes, enforce an upstream budget (80 calls per UTC day,
  10 per minute), and back off on quota/authentication errors. Never log names,
  queries, credentials, or upstream error bodies.
- No browser API key input, cross-origin provider calls, external photos/logos,
  deployment, capacity changes, or arrows in this slice.

## Evidence and verification

Provider docs checked 2026-10-06:
[API-Football guide](https://www.api-football.com/news/post/how-to-get-started-with-api-football-the-complete-beginners-guide),
[squads](https://www.api-football.com/news/post/football-players-squads), and
[terms](https://www.api-football.com/terms). Use the direct API-Sports key;
RapidAPI credentials are not interchangeable. Plan coverage and data freshness
still require verification with the user's account. Retrieval time records when
we fetched the data, not when the provider last checked every transfer.

TDD: first fail server tests for normalization, secret isolation, caching,
bounded inputs, timeouts/errors/quota, and actual HTTP routes. Implement and verify
green. Add failing browser journeys for search/load/assign, team isolation, retry,
and localized mobile use; implement UI and recheck. Format everything, run unit
and browser suites, typecheck, lint and production build. Verify Caddy routing
and live upstream calls when credentials and Docker are available; report their
absence separately from fixture-based validation.
