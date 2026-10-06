# Sticky arrow endpoints

Attach an arrow's start/end to a player marker when a drawing gesture starts/ends
on that marker. Snap to the marker center and store its stable board slot ID.
Resolve attached endpoints from current player coordinates so mouse/keyboard moves
and formation resets move the arrow without adding arrow history. Both ends may
attach independently. Marker identity changes retain the attachment to its slot.

Dragging an endpoint onto another marker attaches it; dragging away detaches it.
Moving the whole arrow detaches both endpoints. Undo restores attachment metadata.
Use the same pointer hit testing on desktop/touch, and keep selection controls
usable above players. Hidden opposition leaves arrows at its current coordinates.
Document EN/TR behavior; verify failing geometry tests and browser movement,
attachment, detachment and undo journeys, then standard quality gates.
