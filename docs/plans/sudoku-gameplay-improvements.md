# Sudoku gameplay improvements plan

## Goals

- Fix incorrect red cell feedback by validating player entries against Sudoku constraints.
- Add pencil-mark notes (shadow numbers) that persist with the daily game.
- Animate Karamel eating when a player feeds Karamel before using a hint.
- Choose hints randomly from all unresolved playable cells.

## Test-driven implementation

1. Add pure unit tests for Sudoku placement validation, note mutation, persisted-state normalization, and random hint selection.
2. Add component tests for correct/conflicting cell feedback, notes mode, feeding feedback, and random hint behavior; run them and confirm they fail.
3. Implement the smallest rule helpers and UI/state changes needed to pass those tests.
4. Update feature documentation and end-to-end coverage for the new player journey.
5. Format the project and run unit tests, type checking, linting, production build, and Playwright tests.

## Design notes

- A filled cell is shown as conflicting only when it duplicates a number in its row, column, or 3x3 box. This avoids treating a legal alternative as wrong before the puzzle is complete.
- Completion still requires the complete solved grid, so legal-but-incorrect guesses do not advance correctness-based progress or finish the game.
- Notes are stored per cell as sorted digit arrays and are removed when a final value is entered in that cell.
- Randomness is injected into the hint selector so it is deterministic in unit tests.
- Feeding uses a short-lived visual state with motion-reduction support and a live status message.
