# Sudoku clear-board plan

## Goal

Add a clear-board control that removes all player entries and pencil marks only after explicit confirmation.

## Test-driven implementation

1. Add a component test that enters a value, declines confirmation, and verifies the board is unchanged.
2. Extend the test to accept confirmation and verify player values and notes are removed while clues remain.
3. Run the focused test and confirm the control is missing.
4. Add a clearly labelled secondary action using native confirmation and the existing initial-state helpers.
5. Add a confirmed-clear browser journey, update documentation, format, and run the complete validation suite.

## Data behavior

- Clearing restores the puzzle's fixed clues and empties every player-editable cell.
- All pencil marks are removed.
- Remaining hints, the browser finish count, and puzzle metadata are preserved.
- Declining confirmation causes no state or localStorage mutation.
