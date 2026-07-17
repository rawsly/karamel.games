# Project context

## Product intent

`rawsly.fun` is a playful, accessible browser arcade for small funny games. Its
visual language is a cozy internet arcade: warm cream, candy colors, chunky
type, tactile cards, and an original caramel-colored cat named Karamel.

The initial vertical slice proves the shared site shell and game discovery
journey without pretending The Password Game is playable before its rules have
been designed.

## Ubiquitous language

- **Arcade**: the `rawsly.fun` website and its shared header, page body, and
  footer.
- **Game card**: a whole-card interactive link on the homepage that introduces
  one game and opens its route.
- **Karamel**: the cat host and mascot. Karamel speaks in playful supporting
  copy but never obscures instructions.
- **The Password Game**: the first planned game, located at
  `/the-password-game`.
- **Teaser**: the honest pre-playable state of a game route. It explains what is
  coming and provides a route back to the arcade.
- **Log event**: a stable event name plus optional structured context. User
  input and secrets must never be included in log context.

## Architecture decisions

- React, Vite, and strict TypeScript form the browser application stack.
- React Router owns client-side routes. The homepage is `/`; game routes are
  top-level slugs rather than nested below `/games`.
- Tailwind provides the design tokens and responsive utilities. The first
  theme is light-only and must respect reduced-motion preferences.
- The logger is a deep module with four caller methods: `debug`, `info`, `warn`,
  and `error`. Level filtering and console formatting stay behind its interface.
- The console writer is the browser adapter at the logger's output seam; tests
  use an in-memory writer at the same seam.
- The top-level error boundary reports through the logger and replaces broken
  UI with recovery actions.
- Tests verify behavior through the rendered application, logger interface, or
  browser journey. Internal modules are not mocked.
- PostgreSQL is the database choice if persistence becomes necessary. Docker
  Compose will be introduced with that feature, not before it.

## Initial acceptance behaviors

1. A visitor sees the shared header, homepage introduction, game card, and
   footer.
2. The accessible game card opens `/the-password-game`.
3. The game route presents its teaser and a route home.
4. Local logs are structured, level-filtered, and silent in production by
   default.
5. Unexpected UI errors are logged and replaced by a friendly recovery screen.
6. A Playwright journey verifies homepage-to-game navigation in Chromium.
