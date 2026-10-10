# Streaming visual balance

Increase the floating streaming action to 52px with 16px text. Give the active exit action a dark background, white text and visible border, distinct from the mint sidebar control. Move the sidebar action above it with enough spacing.

Increase streaming player markers from 56px to 64px (52px on narrow or short screens), including photo bounds. Reduce streaming arrow shafts from 0.8 to 0.45 SVG units and heads to 65% of their normal size, preserving endpoint position, hit targets and editing behavior. Keep normal editor arrows and markers unchanged.

Confirm failing browser size/style regressions before implementation. Check streaming movement, drawing, sidebar editing, small viewport bounds and sticky arrows, then format the project and run unit tests, type checking, lint and production build.
