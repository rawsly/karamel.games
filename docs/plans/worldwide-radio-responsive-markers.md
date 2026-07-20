# Worldwide Radio responsive station marker plan

## Goal

Keep the worldwide catalogue readable by making station cats very small at the default and distant globe views, then enlarging them smoothly as the listener zooms closer.

## Plan

1. Add tests that define minimum, maximum, selected, and clamped marker sizes across the existing camera zoom range.
2. Centralize camera-distance-to-marker-size calculation in the station marker module.
3. Update marker scales during the render loop so OrbitControls zoom changes are reflected without rebuilding the Three.js scene.
4. Preserve the selected marker emphasis and existing texture-switching behavior.
5. Document the responsive sizing behavior and run formatting, unit tests, type checking, linting, build, and end-to-end tests.

## Acceptance criteria

- Unselected cats are substantially smaller at the initial camera distance than before.
- Zooming toward the globe increases marker size smoothly.
- Farther zoom levels never exceed the small minimum, and nearer zoom levels never exceed the maximum.
- Selected cats remain slightly larger than unselected cats at the same distance.
- Marker textures and click targets continue to work without recreating the scene.
