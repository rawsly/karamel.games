# Worldwide Radio

Worldwide Radio is a full-screen globe experience at `/world-radio` for discovering and playing live radio stations around the world.

## Current experience

- A WebGL-powered 3D globe rendered with Three.js
- Country landmasses generated from the bundled Natural Earth-derived `world-atlas` topology
- Drag, touch, wheel, and pinch orbit controls with bounded zoom
- Camera zoom and viewing angle persist when selecting a station and loading its country catalogue
- A compact accessible volume slider starts streams at a comfortable 35% level
- Keyboard controls: Space toggles playback, Tab/Shift+Tab cycles visible stations, and Arrow Up/Down adjusts volume in 5% steps
- Calm automatic rotation that stops while a station is tuning or playing and when the visitor prefers reduced motion
- Atmospheric glow, geographic grid, lighting, and a star field
- A responsive, full-viewport interface with English and Turkish copy
- A no-WebGL visual fallback and an accessible text alternative for the globe
- A home-page entry point and route-specific title and description metadata
- Karamel as the headphone-wearing radio host, with paw-print constellations and a listening-post status panel
- Camera-facing Karamel cat pins positioned from station latitude and longitude
- Tiny station dots at the world view that become compact Karamel pins only after close zoom, sized to reduce overlap in dense radio regions
- A keyboard-accessible station picker that starts with a small discovery set and then shows only stations from the selected country
- Single-station audio playback with pause, resume, stop, tuning, and recoverable error states
- Compact icon controls with localized accessible names and stable mobile spacing
- A dancing headphone-wearing Karamel and equalizer during active playback
- Animated, localized radio facts that appear periodically without interrupting playback

No map imagery or geography is fetched at runtime. This keeps the first view dependable and avoids leaking a visitor's location or browsing details to an external tile provider.

## Architecture

- `WorldRadioPage.tsx` owns the full-screen content and overlay controls.
- `WorldGlobe.tsx` owns Three.js setup, atlas texture generation, controls, resize behavior, and resource cleanup.
- `globeViewState.ts` preserves camera position and orbit target across station-driven scene rebuilds.

Automatic rotation pauses while a station is tuning or actively playing, leaving the selected part of the world steady while listening.

Keyboard shortcuts are global while exploring the globe, but yield to focused inputs, selects, text areas, and editable content so those elements retain their native keyboard behavior. Space is prevented from scrolling the page when it controls playback.

The listening Karamel host lives inside the now-playing card's right side, directly above the play and stop actions. The volume slider shares the playback action row without a redundant visible label; its accessible name remains available to assistive technology. This compact composition keeps listening state and controls visually connected at every viewport size.

- `radioStations.ts` owns Radio Browser normalization, the bounded global catalogue request, and secure fallback stream endpoints.
- `WorldRadioPage.tsx` owns shared station selection and the single HTML audio player.
- `globeScene.ts` contains stable spatial constraints. `stationMarkerRadius` intentionally sits above `globeRadius`, defining the boundary where station pins can be added next without coupling them to the globe mesh.

## Accessibility and motion

The canvas is decorative to assistive technology, while its containing element exposes a concise image description. All visible navigation is keyboard accessible. Automatic globe rotation is disabled when `prefers-reduced-motion: reduce` is active; direct interaction remains available.

Selecting a 3D signal or a station-picker button follows the same playback path. Only one audio element exists, so starting another station replaces the current signal. Route cleanup pauses playback. The player never autoplays on page load and reports unavailable third-party streams without trapping the listener.

While audio is loading or playing, automatic globe rotation pauses so the selected cat pin stays easy to find. Pausing, stopping, or encountering a stream error releases the globe again. The player uses icon-only actions visually, while localized labels and tooltips preserve their meaning for keyboard and assistive-technology users.

During active playback, Karamel gently dances and the listening-post equalizer moves. A shuffled, non-repeating deck surfaces one fact after a random 30–45-second delay, displays it for eight seconds, and then schedules another. Pausing, stopping, changing stations, or encountering an error cancels the current fact cycle. All decorative animation is suppressed by the global reduced-motion treatment.

## Fact sources

The bundled fact deck uses stable science concepts rather than runtime data:

- [NASA Radio Waves](https://science.nasa.gov/ems/05_radiowaves/) documents radio wavelengths, early experiments, radio-emitting objects in space, and conversion of received signals into speaker vibration.
- [NASA Radio vs. Optical Spectrum](https://www.nasa.gov/directorates/somd/space-communications-navigation-program/radio-vs-optical-spectrum/) explains frequency, hertz, transmitters, receivers, and antennas.
- [NASA Basics of Space Flight: Electromagnetics](https://science.nasa.gov/learn/basics-of-space-flight/chapter6-1/) documents electromagnetic propagation at the speed of light in a vacuum.
- [NOAA Introduction to the Ionosphere](https://www.ngdc.noaa.gov/stp/IONO/ionointro.html) explains how the ionosphere and solar activity influence radio propagation.

## Recommended station source

[Radio Browser](https://www.radio-browser.info/) is the recommended first data source. It is a free, open-source, community-maintained directory whose API provides station identity, country, language, tags, stream URLs, health-check state, popularity signals, and geographic coordinates.

The live catalogue uses Radio Browser's DNS-balanced API hostname, validates every response, and keeps a small curated fallback bundled with the application. The integration:

- uses the directory's `all.api.radio-browser.info` hostname rather than hard-coding one mirror;
- requests only stations with `hidebroken=true` and useful coordinates;
- normalizes and bounds the station subset so the globe does not download the entire directory;
- prefers HTTPS-resolved stream URLs because browsers can block HTTP audio on an HTTPS page;
- falls back to bundled stations when discovery or requests fail;
- treats stream playback failures as normal because community station URLs change;
- leaves room for a future click-counter call when a listener starts a station.

Radio Browser is a directory rather than a stream relay: audio still comes from each station's own server. Its documentation offers no uptime guarantee, so the player needs graceful unavailable-station states and should not assume every listed codec works in every browser.

## Global catalogue behavior

The page requests up to 1,500 popular Radio Browser records that are marked healthy, use HTTPS, and include geographic coordinates. It takes one station per country first, then fills remaining space up to a 240-marker rendering limit. This makes every qualifying country in the response visible before adding density to already represented countries, while keeping raycasting and rendering responsive.

Coverage is intentionally reported in the interface instead of claiming a fixed country total. Radio Browser is community-maintained: some countries have no listed station, some entries lack coordinates or HTTPS audio, and the set changes over time. In a July 2026 verification, the query returned 1,500 valid records across 122 country codes. When the directory cannot be reached, the six secure starter stations remain playable and the UI labels the fallback state.

The headset is drawn in the same `240 × 220` coordinate system as Karamel and lives inside the animated host wrapper. This keeps the ear cups aligned at every responsive size and makes the cat and headset move as a single unit during playback.

## Country discovery

The bounded global response is an overview, not the complete inventory for each country. Selecting a station triggers an exact ISO country-code query for up to 300 additional healthy, HTTPS, geolocated stations. The expanded catalogue is particularly useful in station-rich countries such as Türkiye. The result is merged into the globe, and the top-right panel switches from the six-station starter set to only the selected country's stations. Changing countries aborts the stale request so an earlier response cannot replace the current panel.

At the default and distant camera positions, station sprites use restrained caramel dots. Passing the close-zoom threshold swaps their textures to compact cat faces, capped at 0.065 world units. Selected dots and cats receive a distinct treatment with only a restrained 12% size increase, without bypassing the same zoom rules.

In a July 2026 verification, the exact `TR` request returned 300 unique stations and filled the expanded country limit, compared with only two Turkish stations visible in the bounded global sample. Actual totals remain dependent on Radio Browser's community-maintained data and health checks.
