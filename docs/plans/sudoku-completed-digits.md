# Sudoku completed-digit controls plan

## Goal

Remove a digit from the Sudoku number pad after all nine correct instances of that digit are present on the board.

## Test-driven implementation

1. Add pure rule tests covering a completed digit, an incomplete digit, and misleading duplicates.
2. Add a component test that restores a partially solved game with one completed digit and verifies only that number-pad action is hidden.
3. Run the focused tests and confirm the behavior is missing.
4. Implement a focused completion helper and render a layout-preserving placeholder for completed digits.
5. Update feature documentation, format the repository, and run the complete quality suite.

## Behavior

- Fixed clues count toward the nine required values.
- Only values in their correct solution positions count, preventing duplicates or guesses from hiding a control.
- The empty placeholder keeps the number pad stable as digits are completed.
- Hidden digits are removed from pointer and keyboard-accessible controls; keyboard entry remains harmless because every correct position is already filled.
