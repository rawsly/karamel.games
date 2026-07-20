# Worldwide Radio

Worldwide Radio is a full-screen globe experience at `/world-radio` for discovering and playing live radio stations around the world.

## Current experience

- A WebGL-powered 3D globe rendered with Three.js
- Country landmasses generated from the bundled Natural Earth-derived `world-atlas` topology
- Drag, touch, wheel, and pinch orbit controls with bounded zoom
- Gentle automatic rotation that stops when the visitor prefers reduced motion
- Atmospheric glow, geographic grid, lighting, and a star field
- A responsive, full-viewport interface with English and Turkish copy
- A no-WebGL visual fallback and an accessible text alternative for the globe
- A home-page entry point and route-specific title and description metadata
- Karamel as the headphone-wearing radio host, with paw-print constellations and a listening-post status panel
- Interactive station signals positioned from latitude and longitude
- A keyboard-accessible station picker mirroring the globe markers
- Single-station audio playback with pause, resume, stop, tuning, and recoverable error states

No map imagery or geography is fetched at runtime. This keeps the first view dependable and avoids leaking a visitor's location or browsing details to an external tile provider.

## Architecture

- `WorldRadioPage.tsx` owns the full-screen content and overlay controls.
- `WorldGlobe.tsx` owns Three.js setup, atlas texture generation, controls, resize behavior, and resource cleanup.
- `radioStations.ts` owns the curated station catalogue and secure stream endpoints.
- `WorldRadioPage.tsx` owns shared station selection and the single HTML audio player.
- `globeScene.ts` contains stable spatial constraints. `stationMarkerRadius` intentionally sits above `globeRadius`, defining the boundary where station pins can be added next without coupling them to the globe mesh.

## Accessibility and motion

The canvas is decorative to assistive technology, while its containing element exposes a concise image description. All visible navigation is keyboard accessible. Automatic globe rotation is disabled when `prefers-reduced-motion: reduce` is active; direct interaction remains available.

Selecting a 3D signal or a station-picker button follows the same playback path. Only one audio element exists, so starting another station replaces the current signal. Route cleanup pauses playback. The player never autoplays on page load and reports unavailable third-party streams without trapping the listener.

## Recommended station source

[Radio Browser](https://www.radio-browser.info/) is the recommended first data source. It is a free, open-source, community-maintained directory whose API provides station identity, country, language, tags, stream URLs, health-check state, popularity signals, and geographic coordinates.

The current curated catalogue keeps the first playable release deterministic. Station records and HTTPS stream endpoints were selected from the directory and bundled with the application. A future dynamic integration should:

- discover an available API mirror rather than hard-code one host;
- request only stations with `hidebroken=true` and useful coordinates;
- cache a normalized station subset so the globe does not download the entire directory;
- prefer HTTPS-resolved stream URLs because browsers can block HTTP audio on an HTTPS page;
- retry another mirror when discovery or requests fail;
- treat stream playback failures as normal because community station URLs change;
- call the documented click-counter endpoint when a listener starts a station.

Radio Browser is a directory rather than a stream relay: audio still comes from each station's own server. Its documentation offers no uptime guarantee, so the player needs graceful unavailable-station states and should not assume every listed codec works in every browser.
