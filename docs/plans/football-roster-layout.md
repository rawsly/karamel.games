# Spacious roster and clear drag interactions

Widen the tactics workspace and reserve readable side-list widths on wide screens.
Move rosters below the pitch at widths where side-by-side placement would squeeze
names or pitch markers. Improve card typography, spacing and drag feedback.
Verify desktop/mobile layout and existing pointer assignment behavior, then refine
drag/drop semantics based on the user's clarification. Preserve loaded data and
run failing-test-first interaction coverage and standard quality checks.

The user selected both directions. Dragging an assigned board player back onto
its own squad list clears that slot's assignment and restores its original
coordinates. The member appears as unassigned again. Manual/custom players not
in that team's squad cannot be returned. Add a Return to squad button for keyboard
and touch users. Add a pointer-following name card and valid list highlighting.

Verification: the new layout browser test and return-assignment unit test failed
before implementation and passed afterward. Browser coverage exercises reserve
assignment, return by drag and button, pointer feedback, mobile cancellation and
responsive rail placement. Visually inspect a populated desktop board, format the
whole project and run all unit tests, football browser tests, type checking, lint
and production build.
