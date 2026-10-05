# Public discovery freshness and room settings

Continue on the dedicated Pati Picasso feature branch. Reproduce discovery when a visitor opens the directory before a public room exists; currently the browser keeps a one-time snapshot until the visitor manually refreshes. Verify public/private metadata and last-player cleanup rather than changing temporary-room persistence.

Use failing rendered-component and browser tests first. Load public studios automatically and refresh every 15 seconds while the page is visible, plus on returning to the tab. Preserve language/category filters, prevent overlapping requests, clean up timers/listeners, and keep manual refresh. Explain that the host must remain in a temporary room; show matching and total counts so filtered-out rooms are understandable.

Add a compact read-only configuration panel sourced from server state, visible to host and guests in lobby and all game phases: public/private visibility, word language, category, player limit, and winning score. Localize labels and keep mobile/keyboard accessibility. Update bilingual documentation. Format the whole repository, run regression tests, lint, typecheck, production build and relevant development/production browser journeys.
