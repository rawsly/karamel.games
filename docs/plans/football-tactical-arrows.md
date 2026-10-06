# Tactical arrows

Add a focused pitch wrapper with separate Move players and Draw arrows modes.
Drag with a mouse, pen or touch to create straight directional arrows, preview
the stroke, constrain endpoints to the pitch, and discard cancelled or tiny
gestures. Drawing mode covers player markers so arrows can start at a player
without moving them. Escape cancels the active gesture and returns to movement.

Use normalized coordinates so arrows scale with the pitch. Provide a keyboard
alternative with labeled start/end percentage inputs, an Add arrow button, and
an arrow selector with Delete and Clear controls. Limit the board to 30 arrows.
Arrows remain independent of team changes and position resets and last only in
the current page session. Keep English and Turkish controls and guidance.

First confirm failing geometry and UI tests, then implement the focused module.
Add desktop/touch browser journeys covering drawing, cancellation, deletion,
movement and formation preservation. Run whole-project formatting, tests,
type checking, lint, production build and football browser journeys.
