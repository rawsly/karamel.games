# Worldwide Radio: 3D World Map Plan

## Goal

Create the first slice of Worldwide Radio: a full-screen, interactive 3D globe that will later host radio-station markers.

## Scope

- Add a `/world-radio` route and a discoverable card on the home page.
- Give the route a dedicated full-viewport shell without the shared site header or footer.
- Render an interactive WebGL globe with recognizable country landmasses, an atmospheric glow, and a star field.
- Support pointer drag, wheel, and touch gestures through accessible camera controls.
- Provide visible navigation, an informative introduction, interaction instructions, and an honest "stations coming next" status.
- Respect reduced-motion preferences and preserve a readable fallback if WebGL initialization fails.
- Keep globe scene configuration and the future station-marker boundary in focused modules.
- Add English and Turkish interface copy and route-specific metadata.

## TDD sequence

1. Add route-level tests for the full-screen radio shell, home-page access point, copy, and accessible globe description.
2. Run the focused tests and confirm they fail because the feature does not exist.
3. Add pure scene-data tests for stable globe and camera settings.
4. Implement the smallest route, page, and scene modules that satisfy those tests.
5. Add an end-to-end journey that opens Worldwide Radio and verifies its full-screen controls.
6. Refactor only with the tests green.

## Verification

- `pnpm test`
- `pnpm typecheck`
- `pnpm lint`
- `pnpm test:e2e`
- `pnpm build`
- `pnpm format`
- `pnpm format:check`
- Visual review at desktop and mobile viewport sizes

## Out of scope

- Fetching or curating radio stations
- Station pins, clustering, search, or geographic filtering
- Audio playback and now-playing metadata
