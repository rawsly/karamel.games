# Drag squad players onto the pitch

Show only unassigned players from the selected Home squad on the left and Away squad on the right of the
pitch. Keep lists scrollable and compact, with names, shirt numbers and positions.
On small screens place the lists below the pitch to preserve usable marker sizes.
Hide the Away list with opposition. Do not fetch additional provider data.

Drag a roster entry onto a same-side marker using pointer capture for mouse,
pen and touch. Highlight the target; drops outside markers or on the other team
do nothing. Replace the target assignment without moving the marker; the replaced
squad member returns to the unassigned list. Reject duplicate assignments.
Cancelled gestures preserve the board. Also allow clicking
a roster entry then a marker for keyboard/touch accessibility.

Use focused list and assignment modules, bilingual guidance and live feedback.
Start with failing assignment/UI tests, cover pointer and click journeys in
browser tests, then run formatting, tests, typecheck, lint and build.
