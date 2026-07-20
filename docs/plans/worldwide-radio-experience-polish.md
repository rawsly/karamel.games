# Worldwide Radio experience polish plan

## Goal

Make Worldwide Radio calmer, clearer, and more cat-friendly: slow and pause the globe appropriately, replace signal dots with Karamel pins, prevent player overlap, refine the station scrollbar, animate the listening host, and surface playful educational facts.

## Implementation

1. Slow automatic globe rotation and pause it while a station is tuning or playing, while continuing to honor reduced-motion preferences.
2. Replace sphere station markers with camera-facing cat-head sprites that remain selectable and correctly occluded by the globe.
3. Replace player action text with accessible icon buttons and use a stable responsive layout that prevents translated content from overlapping.
4. Give the horizontal and vertical station pickers a thin, rounded, cat-themed scrollbar and contained overscroll.
5. Animate the existing headphone-wearing Karamel and equalizer only during active playback, with a reduced-motion fallback.
6. Show a non-repeating localized radio/science fact every 30–45 seconds during playback, automatically dismiss it after eight seconds, and cancel it when playback stops.
7. Update English and Turkish copy, feature documentation, component coverage, and the end-to-end Worldwide Radio journey.

## TDD sequence

- Add and confirm failing tests for each numbered behavior before implementing that behavior.
- Run focused tests after every increment before moving to the next one.
- Finish with the complete unit suite, type checking, linting, production build, end-to-end journeys, full-project formatting, and formatter verification.

## Accessibility and constraints

- Preserve 44-by-44-pixel action targets, localized accessible names, keyboard focus styles, and the accessible station list.
- Announce facts politely without moving focus and provide an accessible dismiss action.
- Disable decorative animation for visitors who prefer reduced motion.
- Keep facts and marker artwork bundled locally; do not add runtime requests or a new icon, animation, or model dependency.
- Treat third-party stream failures as recoverable and allow automatic globe rotation to resume after an error.
