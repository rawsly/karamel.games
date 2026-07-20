# Worldwide Radio global catalogue and map clarity plan

## Goal

Make the listening host feel visually coherent, make the globe readable rather than luminous, and replace the six-station demo with a live, geographically broad station catalogue.

## Plan

1. Add tests for Radio Browser response normalization, invalid/broken station rejection, geographic de-duplication, and fallback behavior before implementing the catalogue client.
2. Load healthy HTTPS stations with coordinates from Radio Browser, normalize them behind the existing `RadioStation` interface, cache the result for the session, and retain a geographically diverse fallback when the directory is unavailable.
3. Update the page to expose loading, coverage, and failure states without preventing playback of fallback stations.
4. Add testable globe palette configuration, then reduce land, atmosphere, grid, star, and light intensity while strengthening country outlines and ocean/land contrast.
5. Replace independently positioned headphone pieces with a single responsive headset component inside the same animated wrapper as Karamel, so the headset stays aligned and dances with the cat.
6. Update feature documentation with catalogue limits, third-party availability behavior, and the Radio Browser source.
7. Format the project and run unit tests, type checking, linting, production build, and end-to-end tests.

## Acceptance criteria

- Healthy Radio Browser records with valid coordinates and HTTPS resolved streams appear as playable cat markers.
- The experience is no longer limited to a six-item hard-coded list and communicates live catalogue loading or fallback use.
- Duplicate locations do not create an unreadable pile of markers, and a bounded catalogue keeps the globe responsive.
- Karamel and the headset animate as one aligned unit during playback.
- Countries remain distinguishable with a darker, calmer globe and reduced glow.
- Reduced-motion preferences still suppress decorative animation.
