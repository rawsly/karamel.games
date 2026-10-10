# Larger fullscreen controls

Continue the football streaming feature on its dedicated branch. Increase fullscreen editor and streaming control sizes: 56px buttons and fields, 18px control text, larger checkboxes and color pickers, and 56px player markers. Increase the desktop editor sidebar width to accommodate the controls.

For narrow or short viewports use 48px controls and markers with 16px text to preserve usable board space. Keep normal-page sizing unchanged, reserve enough streaming header space to fit the horizontal pitch, and keep player names and arrow attachment measurements aligned with the new marker sizes.

Add browser regressions for fullscreen button, field and marker dimensions, streaming exit controls, and small-screen pitch bounds. Confirm the new dimension tests fail before changing CSS. Verify existing fullscreen, streaming, movement and sticky-arrow journeys, then run formatting, unit tests, type checking, lint and production build.
