# Direct arrow selection and editing

Remove the arrow dropdown. In movement mode, clicking an arrow selects it;
dragging its shaft moves the arrow, and selected endpoint handles reshape it.
Keep coordinates bounded, preserve direction during translation, cancel drafts
on pointer cancellation or mode change, and record each completed edit as one
undo step. Delete removes the selected arrow outside typing fields and dialogs.
Selecting a player clears arrow selection to avoid ambiguous deletion.

Replace SVG rectangular focus outlines with a highlighted line and endpoint
handles. Keep keyboard selection with Tab/Enter, keyboard arrow movement and
endpoint adjustment, and visible EN/TR instructions. Verify geometry, absence
of the dropdown, deletion and keyboard undo, then desktop/mobile pointer editing
and cancelled gestures. Run formatter, unit tests, typecheck, lint, build and
football E2E coverage.
