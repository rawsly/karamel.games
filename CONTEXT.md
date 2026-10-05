# Project context

## Product intent

`karamel.games` is a playful, accessible browser arcade for small funny games. Its
visual language is a cozy internet arcade: warm cream, candy colors, chunky
type, tactile cards, and an original caramel-colored cat named Karamel.

The first playable vertical slice carries the visitor from game discovery to a
complete round of The Password Game.

## Ubiquitous language

- **Arcade**: the `karamel.games` website and its shared header, page body, and
  footer.
- **Game card**: a whole-card interactive link on the homepage that introduces
  one game and opens its route.
- **Karamel**: the cat host and mascot. Karamel speaks in playful supporting
  copy but never obscures instructions.
- **The Password Game**: the first planned game, located at
  `/the-password-game`.
- **Karamel Sudoku**: the daily Sudoku game at `/sudoku`. Correct entries feed
  Karamel and advance mood milestones; three feed-to-unlock hints are available
  per local daily game.
- **Password rule**: a numbered condition evaluated against the current playful
  password. Rules remain visible and active after being revealed.
- **Revealed rule**: a password rule the player has reached. The next rule is
  revealed only while every visible rule passes; visible rules never become
  hidden again during that round.
- **Difficulty tier**: one of three ten-rule stretches: Cozy Warm-up, Mischief
  Mode, and Karamel Has No Mercy. Each tier has its own Karamel portrait and is
  announced when unlocked.
- **Completion**: the reversible state in which all thirty password rules pass.
  Karamel celebrates immediately, without a submit action.
- **Learning lab**: a playful, interactive learning experience that belongs to
  the arcade but is not presented or counted as a game.
- **Karamel's Cloud Atlas**: the first learning lab, located at
  `/cloud-cheatsheet`, for comparing AWS and Google Cloud concepts and services.
- **Cloud category**: one of ten stable application-platform jobs represented in
  the Atlas catalog, architecture, and comparison panel.
- **Provider view**: the AWS or Google Cloud version of the interactive reference
  architecture. Comparison details always show both providers.
- **Cloud relationship**: an honest mapping label: Close match, Overlapping
  tools, Different models, or No direct match.
- **Discovery progress**: the locally saved set of Cloud categories a visitor
  has opened. It is informational and has no score or correctness state.
- **Log event**: a stable event name plus optional structured context. User
  input and secrets must never be included in log context.

## Architecture decisions

- React, Vite, and strict TypeScript form the browser application stack.
- React Router owns client-side routes. The homepage is `/`; game routes are
  top-level slugs rather than nested below `/games`.
- Tailwind provides the design tokens and responsive utilities. The first
  theme is light-only and must respect reduced-motion preferences.
- The OFL-licensed Nunito variable font is bundled in Latin and Latin Extended
  subsets so English and Turkish glyphs render consistently on every platform.
- The logger is a deep module with four caller methods: `debug`, `info`, `warn`,
  and `error`. Level filtering and console formatting stay behind its interface.
- The console writer is the browser adapter at the logger's output seam; tests
  use an in-memory writer at the same seam.
- The top-level error boundary reports through the logger and replaces broken
  UI with recovery actions.
- Tests verify behavior through the rendered application, logger interface, or
  browser journey. Internal modules are not mocked.
- English and Turkish copy live in one typed translation catalog. The saved
  `karamel.games.language` browser preference wins over browser-language
  detection; unsupported languages fall back to English, and storage failures
  leave the current in-memory choice usable.
- The language selector updates the rendered arcade, Password Game, recovery
  screen, document language, title, and description without changing routes.
- Learning labs are top-level routes and appear in a separate homepage section;
  shared navigation keeps both Learning and Play available on every route.
- Karamel's Cloud Atlas uses one typed, provider-extensible catalog for service
  references, relationship labels, official documentation URLs, and provider
  icon assets. Localized teaching copy remains in the translation catalog.
- Atlas selection is shareable through `category` and `provider` query
  parameters. Invalid values fall back to Virtual machines and AWS.
- Atlas discovery progress is saved under the versioned
  `karamel.games.cloud-atlas.progress.v1` browser key. Malformed or unavailable
  storage falls back safely while in-memory exploration remains usable.
- Cloud comparisons describe billing drivers without embedding prices. Every
  release records a visible review date and links current provider sources.
- Password progression is a deep in-process module with two operations: start a
  round and enter an edited password. Rule evaluation and reveal progression
  remain behind that interface.
- The password input is an intentionally visible playground field. The arcade
  warns visitors not to enter real credentials and never logs its value.
- Sudoku puzzle selection is deterministic for the player's local date. Daily
  entries, hint usage, completion, and browser-local finish counts remain in
  `localStorage`; the UI must never present those counts as global player data.
- Every curated Sudoku puzzle must pass automated clue, solution, solvability,
  and single-solution validation before it can enter the catalog.
- PostgreSQL is the database choice if persistence becomes necessary. Docker
  Compose services for local database development and tests will be introduced
  with that feature, not before it.
- Production is served from a Docker Compose application on an Ubuntu Amazon
  Lightsail instance. Caddy serves the SPA, redirects `www.karamel.games` to
  `karamel.games`, manages HTTPS, and retains certificate state in named
  volumes.
- Production deployment is manually dispatched from GitHub Actions after CI
  passes. Releases are immutable directories keyed by commit SHA so an earlier
  image can be reactivated without rebuilding.

## Initial acceptance behaviors

1. A visitor sees the shared header, homepage introduction, game card, and
   footer.
2. The accessible game card opens `/the-password-game`.
3. The game route starts with a visible safe-play input and only Rule 1.
4. Passing every visible rule reveals the next numbered rule, newest first,
   until all thirty are visible.
5. Visible rules re-evaluate on every edit and communicate Passed or Not yet
   without relying on color alone.
6. Rules 11 and 21 unlock a harder difficulty tier, swap Karamel's portrait,
   and announce the change to assistive technology.
7. Passing all thirty rules immediately shows Karamel's reversible Password
   accepted celebration.
8. Local logs are structured, level-filtered, and silent in production by
   default.
9. Unexpected UI errors are logged and replaced by a friendly recovery screen.
10. A Playwright journey verifies discovery and game completion in Chromium.
11. A visitor receives English or Turkish from a saved choice or browser
    detection, can switch language, and keeps that choice after reloading.
12. A visitor can discover Karamel's Cloud Atlas separately from games, switch
    its AWS/Google Cloud architecture, and open all ten comparison categories.
13. Atlas category/provider choices are shareable, exploration is remembered
    locally, and the full experience remains usable in Turkish and without
    browser storage.

## Enigma live rooms

Enigma is operated entirely through the machine drawing at `/enigma`: rotor cartridges, ring collars, starting wheels, and plugboard sockets. The browser hashes a canonical setup to select a room, then encrypts/decrypts each transmission locally. A bounded, ephemeral Node WebSocket relay broadcasts ciphertext and anonymous membership; no history database is introduced. Matching settings are a rendezvous mechanism, not secure authorization. The production chat service stays behind Caddy on the private Compose network. See `docs/features/enigma.md` for operation and limits.
