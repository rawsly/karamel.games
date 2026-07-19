# Sudoku shortcut and focus-ring polish plan

## Goals

- Use `X` to toggle Notes mode.
- Use `C` to clear the selected editable cell.
- Render keyboard focus around all four sides of a Sudoku cell.

## Test-driven implementation

1. Update component tests to require `X` and `C`, and add a focus-style regression assertion for grid cells.
2. Update the Playwright Sudoku journey to exercise the new shortcuts.
3. Run focused tests to verify the new keys and focus treatment are missing.
4. Replace the shortcut mapping and use a cell-specific inset focus ring that cannot be clipped by the board.
5. Update player documentation, format the project, and run every validation check.

## Accessibility

- Grid cells retain a strong `focus-visible` indicator rather than removing keyboard focus styling.
- The ring is inset within each cell, which makes all four edges visible even at the board boundary.
- Modified shortcuts and events from editable controls remain ignored.
