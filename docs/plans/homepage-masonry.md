# Homepage masonry and interaction polish

## Scope

Keep the existing bilingual content, illustrations, routes, and learning section.
Replace the six full-width experience cards with a responsive masonry grid, with
natural card heights and source-order keyboard navigation. Use one column below
768px and two columns above it. Update the outdated experience count.

## Implementation

1. Add browser tests first for responsive placement, all six destinations,
   language changes, keyboard focus, hover feedback, and reduced motion.
2. Confirm the new layout test fails against the current homepage.
3. Add a focused grid component using ResizeObserver to calculate row spans from
   natural card heights. Retain an ordinary grid when observation is unavailable.
4. Style compact cards with consistent spacing and varied illustration heights.
   Animate card lift and decorative art on hover/focus; disable motion when requested.
5. Document behavior and run formatting, unit tests, browser tests, type checking,
   lint, and production build. Inspect desktop and mobile screenshots.

## Verification

Browser checks must confirm uneven card heights without overlaps, no horizontal
overflow at 320px, stable routes/order after switching to Turkish, keyboard access,
and no transform under reduced motion. Existing homepage unit tests protect
localized actions and decorative illustration semantics.

## Follow-up: consistent artwork

Left-align all six feature illustrations within their cards and use a shared
200px artwork height, preserving proportions on narrow screens. Replace the
Pati Picasso mascot with a decorative SVG of an easel, cat sketch, paint palette,
and brush, matching the existing outlined illustrations. First add and run a
failing browser check for alignment, height, and decorative drawing artwork;
then implement, inspect screenshots, and rerun the repository checks.
