# Sudoku Space notes shortcut plan

## Goal

Replace the `X` Notes mode shortcut with Space while retaining `C` for clearing.

## Test-driven implementation

1. Update the component shortcut test to require Space.
2. Update the Playwright Sudoku journey to toggle Notes mode with Space.
3. Run the focused test and confirm Space does not yet toggle the mode.
4. Map Space to Notes mode and prevent its native focused-button activation.
5. Update the shortcut guide and feature documentation, then run all repository checks.

## Interaction safeguards

- The handler calls `preventDefault()` so Space does not also activate the focused grid cell or control.
- Modified key combinations and editable form targets remain ignored.
- The on-screen Notes mode button remains available for pointer and touch users.
