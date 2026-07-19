# Sudoku global Space shortcut plan

## Goal

Make Space toggle Notes mode anywhere on the Sudoku page and prevent its normal page-scroll behavior even when the board is not focused.

## Test-driven implementation

1. Add a component test that dispatches Space at the window with no board-cell focus.
2. Assert the event is cancelled and Notes mode toggles.
3. Run the focused test and confirm the page-scoped handler misses the event.
4. Move Space handling to a lifecycle-managed window listener while keeping digit and clear shortcuts scoped to the game page.
5. Preserve normal Space behavior while the confirmation dialog is open, update documentation, format, and run all checks.

## Safeguards

- The listener exists only while the Sudoku page is mounted and is removed on unmount.
- Modified key combinations and editable form controls remain ignored.
- The Karamel clear-board dialog suspends the global shortcut so its buttons remain normally keyboard-operable.
