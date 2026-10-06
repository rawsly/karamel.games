# Football squad prefilling and quick player selection

## Scope

Remove horizontal/vertical sliders. Keep pointer dragging and arrow-key movement.
Prefill each selected team's formation slots using API-Football's broad player
positions: goalkeeper, defenders, midfielders and attackers. Derive slot roles
from formation/slot number, not dragged coordinates. Match only compatible known
roles; missing or unknown roles leave slots empty. Choose candidates deterministically
by jersey number then provider ID. This is a suggested board, not a match lineup.
Preserve manual names, valid current assignments, formations and all coordinates.
When changing teams replace old roster assignments that are absent from the new
squad. Do not assign a roster player twice within one team; opposite teams remain
independent. Loading an empty squad does not erase the board.

Double-click a board marker to open a native dialog of that team's available
players, grouping suitable positions first and remaining roles afterward. Already
used players are disabled with a clear explanation; the current player remains
selectable. Share assignment rules between the dialog and existing sidebar menu.
Enter/Space on a marker and a sidebar Choose player button provide keyboard/touch
access. Escape/close cancel and restore focus. Assignment changes only name/roster
identity, closes the dialog and keeps the selected marker. No network requests
are made by the player picker.

## TDD and verification

Fail tests for formation roles, matching/missing positions, manual-name protection,
squad replacement, duplicate rejection and removed sliders. Add browser coverage
for automatic board names, double-click selection, role ordering, disabled used
players, team isolation, keyboard/touch access and Escape. Update prior movement
tests to inspect marker coordinates directly. Retain touch-cancellation coverage.
Format the whole project, run unit/browser tests, typecheck, lint, production
build and focused production-preview journeys. Inspect mobile and desktop picker
screenshots. Update English/Turkish feature docs. Preserve prior local work; no
deployment, provider changes or real match lineup claims.
