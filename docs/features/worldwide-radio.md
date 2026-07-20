# Worldwide Radio

Worldwide Radio is a full-screen globe experience at `/world-radio`. Its first release establishes the geographic and visual foundation for discovering live radio stations around the world.

## Current experience

- A WebGL-powered 3D globe rendered with Three.js
- Country landmasses generated from the bundled Natural Earth-derived `world-atlas` topology
- Drag, touch, wheel, and pinch orbit controls with bounded zoom
- Gentle automatic rotation that stops when the visitor prefers reduced motion
- Atmospheric glow, geographic grid, lighting, and a star field
- A responsive, full-viewport interface with English and Turkish copy
- A no-WebGL visual fallback and an accessible text alternative for the globe
- A home-page entry point and route-specific title and description metadata

No map imagery or geography is fetched at runtime. This keeps the first view dependable and avoids leaking a visitor's location or browsing details to an external tile provider.

## Architecture

- `WorldRadioPage.tsx` owns the full-screen content and overlay controls.
- `WorldGlobe.tsx` owns Three.js setup, atlas texture generation, controls, resize behavior, and resource cleanup.
- `globeScene.ts` contains stable spatial constraints. `stationMarkerRadius` intentionally sits above `globeRadius`, defining the boundary where station pins can be added next without coupling them to the globe mesh.

## Accessibility and motion

The canvas is decorative to assistive technology, while its containing element exposes a concise image description. All visible navigation is keyboard accessible. Automatic globe rotation is disabled when `prefers-reduced-motion: reduce` is active; direct interaction remains available.

## Next slice

The planned station layer can project latitude and longitude onto `stationMarkerRadius`, then add selection, clustering, country discovery, and audio playback independently of the base globe.
