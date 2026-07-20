# Worldwide Radio stations and playback plan

## Goal

Turn the globe into a playable radio experience: visitors can select visible stations on the map, hear the selected stream, and control playback without leaving the page.

## Implementation

1. Add a small, curated station catalogue with stable identifiers, coordinates, location labels, and HTTPS stream URLs sourced from Radio Browser records.
2. Add tested geographic projection and playback-state helpers before implementing UI behavior.
3. Render interactive station markers above the Three.js globe and expose an accessible station list so mouse, touch, and keyboard users can select the same stations.
4. Own a single HTML audio element in the page, with play/resume and stop controls, loading/error feedback, and cleanup when the route unmounts.
5. Localize player and station-selection copy in English and Turkish.
6. Update feature documentation and end-to-end coverage.

## Verification

- Confirm the new unit/component tests fail before implementation and pass afterward.
- Run the complete unit suite, type checking, linting, production build, and Playwright journeys.
- Format the entire project and run the formatter check.
- Interactively verify selecting a marker/list item and using play/stop in a browser when the browser runtime is available.

## Constraints

- Streams are operated by third parties and may be temporarily unavailable or reject a browser codec. Playback errors must remain recoverable.
- Only one station may play at a time.
- Marker selection must not prevent normal globe rotation and zoom.
