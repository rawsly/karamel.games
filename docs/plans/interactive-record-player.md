# Interactive record player implementation plan

- Add `/record-player` and a bilingual homepage entry on a dedicated branch.
- Build a responsive staggered record collection with CSS vinyl grooves, colored labels, artist credits, hover/focus animation and reduced-motion support.
- Open a viewport-filling player with a wood turntable, interactive platter/tonearm, playback, seeking, volume, previous/next, repeat, and a right-hand collection queue. On mobile the queue stacks below the controls.
- Use one HTML audio element and synchronize visuals with media events. Handle loading, rejected playback, unsupported media, switching races and cleanup. No autoplay until a user explicitly starts playback.
- Provide keyboard-accessible controls, Escape/back navigation, focus restoration, English/Turkish copy and visible source/licensing credits.
- Start with a small curated public-domain collection; verify composition and recording rights separately, store exact sources and serve local audio to avoid third-party streaming dependency.
- TDD: first failing component tests for opening/closing, playback, track switching and media failures; then implement. Add desktop/mobile browser journeys with deterministic media, plus check real local audio loads.
- Document music provenance, interaction, limitations and extension instructions. Format the whole repository; run unit tests, type checking, lint, production build and relevant Playwright journeys. Inspect desktop/mobile screenshots.

## Implementation decisions

- Use a staggered responsive grid for the four-record starter collection. Preserve DOM reading order.
- Include one public-domain performance, one CC BY-SA 2.5 performance and two CC BY 3.0 recordings. These require no paid license; keep visible performer/source/license credits and unchanged local copies. Exact provenance is documented in `docs/features/record-player.md`.
- Use a native modal dialog filling the viewport, with optional native fullscreen. Keep one audio element and change its source imperatively so React does not interrupt a new playback request with a duplicate source update.
- Browser verification exposed StrictMode cleanup and source-switch interruption; restore the initial source during effect setup and invalidate stale playback promises on pause/switch/unmount. Add queue-selection regression coverage.
