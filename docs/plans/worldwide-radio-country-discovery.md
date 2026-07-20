# Worldwide Radio country discovery plan

## Goal

Make the global view readable as a field of tiny station dots, reveal cat markers only at close zoom, and turn country selection into deeper local discovery with a contextual station list.

## Plan

1. Add tests for zoom-dependent marker kind, dot sizing, and selected-state behavior.
2. Add country codes to normalized station records and tests for safe country-specific Radio Browser URLs and larger country catalogues.
3. Load a selected station's country catalogue on demand, merging those stations into the globe while preserving the bounded global overview.
4. Change the top-right panel to show no global wall of stations: before selection it gives guidance, and after selection it shows only stations from the selected country with loading and fallback states.
5. Keep audio playback stable while country stations load and handle directory failures without removing already available stations.
6. Update English and Turkish copy, feature documentation, and automated UI coverage.
7. Format and run unit tests, type checking, linting, build, and end-to-end tests.

## Acceptance criteria

- At the initial and distant camera positions, every unselected station renders as a very small dot.
- Cat textures appear only after crossing a close-zoom threshold; a selected station remains identifiable.
- Selecting a Turkish station requests the full healthy HTTPS catalogue for `TR`, rather than relying on the limited global sample.
- The station panel lists only stations whose country code matches the selected station.
- Selecting another country replaces the panel contents and stale requests cannot overwrite the new selection.
- Directory errors retain known stations and expose an honest localized state.
